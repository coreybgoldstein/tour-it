import "server-only";
import { randomUUID } from "crypto";
import { sameCourse } from "./booked";
import { readConfirmation, type RawFlight, type RawFound } from "./confirm";
import { shiftDay } from "./deadline";
import { planDays } from "./plan";
import { pickedOption } from "./planServer";
import { ApiError, cleanDate, cleanName, db, now, ok, type GolferRow, type OptionRow, type TripRow } from "./server";
import { DESTINATIONS } from "./allDestinations";
import { BOOKED_KINDS, type BookedThing, type CompanyBooking, type Found, type FoundLeg, type FoundTrip, type TravelLegView } from "./types";

// What's booked, and how everyone gets there. Both hang off the option that
// was locked in, so if the group votes again the old details don't tag along.

const MAX_THINGS = 40, MAX_TEES = 10, MAX_READS = 50, SLACK = 2; // days either side of the trip, for people who come early
type BookedRow = BookedThing & { tripId: string; optionId: string };
type TravelRow = Omit<TravelLegView, "name">;
const COLS = "id,kind,day,times,endDay,endTime,title,courseId,address,phone,note,code,addedBy,quoteId";

const time = (v: unknown) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
const text = (v: unknown, max: number) => cleanName(v, max) || null;
const near = (d: string | null, o: OptionRow, slack = SLACK) => !!d && d >= shiftDay(o.startDate, -slack) && d <= shiftDay(o.endDate, slack);

/** Confirmation numbers only go to the captain. Anyone holding one could change the booking. */
export async function bookedView(t: TripRow, o: OptionRow | null, captain: boolean): Promise<BookedThing[]> {
  if (!o || t.status !== "LOCKED") return [];
  const rows = ok(await db().from("GroupTripBooked").select(COLS).eq("tripId", t.id).eq("optionId", o.id)) as (BookedThing & { addedBy: string; quoteId: string | null })[];
  const ids = captain ? [...new Set(rows.map((r) => r.quoteId).filter((x): x is string => !!x))] : [];
  const who = new Map(ids.length ? (ok(await db().from("GroupTripQuote").select("id,partner:TripPartner(name)").in("id", ids)) as unknown as { id: string; partner: { name: string } }[]).map((q) => [q.id, q.partner.name]) : []);
  return rows.map(({ quoteId, ...b }) => ({ ...b, addedBy: undefined, times: [...(b.times ?? [])].sort(), code: captain ? b.code : null, ...(captain ? { from: quoteId ? who.get(quoteId) ?? null : null } : {}) }))
    .sort((a, b) => (a.day + (a.times[0] ?? "99")).localeCompare(b.day + (b.times[0] ?? "99")));
}
export async function travelView(t: TripRow, o: OptionRow | null, golfers: GolferRow[]): Promise<TravelLegView[]> {
  if (!o || t.status !== "LOCKED") return [];
  const name = new Map(golfers.map((g) => [g.id, g.name]));
  const rows = ok(await db().from("GroupTripTravel").select("golferId,way,how,day,time,flight,airport").eq("tripId", t.id).eq("optionId", o.id)) as TravelRow[];
  return rows.filter((r) => name.has(r.golferId)).map((r) => ({ ...r, name: name.get(r.golferId)! })).sort((a, b) => (a.day + (a.time ?? "99")).localeCompare(b.day + (b.time ?? "99")));
}

function clean(raw: unknown, o: OptionRow): Omit<BookedThing, "id"> {
  const x = (raw ?? {}) as Record<string, unknown>, kind = BOOKED_KINDS.find((k) => k === x.kind), title = cleanName(x.title, 90), day = cleanDate(x.day);
  if (!kind) throw new ApiError(400, "Bad request.");
  if (!title) throw new ApiError(400, kind === "tee" ? "Which course is it?" : kind === "stay" ? "Add the name of the place." : "Say what the ride is.");
  if (!day) throw new ApiError(400, kind === "stay" ? "Add the day you check in." : "Add the day.");
  if (kind === "tee" ? !near(day, o, 0) : !near(day, o)) throw new ApiError(400, "That day isn't part of this trip. Check the date.");
  const times = [...new Set((Array.isArray(x.times) ? x.times : []).map(time).filter((v): v is string => !!v))].sort().slice(0, kind === "tee" ? MAX_TEES : 1);
  const endDay = kind === "stay" ? cleanDate(x.endDay) : null;
  if (endDay && (endDay <= day || !near(endDay, o))) throw new ApiError(400, "Check out has to be after check in, and close to the trip.");
  const c = kind === "tee" ? o.courses.find((y) => y.id === x.courseId && sameCourse(y.name, title)) ?? o.courses.find((y) => sameCourse(y.name, title)) : null;
  return { kind, day, times, endDay, endTime: endDay ? time(x.endTime) : null, title: c?.name ?? title, courseId: c?.id ?? null, address: text(x.address, 160), phone: text(x.phone, 40), note: text(x.note, 240), code: text(x.code, 60) };
}

/** Who's adding it. A company can only touch what it added. */
export type Source = { addedBy: "captain" | "company" | "email"; quoteId: string | null };
export const CAPTAIN: Source = { addedBy: "captain", quoteId: null };

/**
 * Adds what's new and updates what changed, so the same confirmation twice
 * doesn't double up and a moved tee time replaces the old one. Returns how many it touched.
 */
export async function putItems(t: TripRow, o: OptionRow, list: Omit<BookedThing, "id">[], by: Source) {
  const have = ok(await db().from("GroupTripBooked").select(COLS).eq("tripId", t.id).eq("optionId", o.id)) as (BookedThing & { quoteId: string | null })[], used = new Set<string>(), fresh: typeof list = [];
  let n = 0;
  for (const x of list) {
    const same = have.find((y) => !used.has(y.id) && y.kind === x.kind && y.title === x.title && (x.kind === "stay" || y.day === x.day)
      // Two rounds at one course in a day is real, so only swap times that aren't on there as their own round.
      && (x.kind !== "tee" || list.filter((z) => z.kind === "tee" && z.title === x.title && z.day === x.day).length === 1));
    if (!same) { fresh.push(x); continue; }
    used.add(same.id);
    // Keep what we had where the new email doesn't say.
    const next = { ...x, times: x.times.length ? x.times : same.times ?? [], endDay: x.endDay ?? same.endDay, endTime: x.endTime ?? same.endTime, address: x.address ?? same.address, phone: x.phone ?? same.phone, note: x.note ?? same.note, code: x.code ?? same.code };
    if ((Object.keys(next) as (keyof typeof next)[]).every((k) => String(next[k] ?? "") === String(same[k] ?? ""))) continue;
    ok(await db().from("GroupTripBooked").update({ ...next, updatedAt: now() }).eq("id", same.id)); n++;
  }
  if (have.length + fresh.length > MAX_THINGS) throw new ApiError(409, "That's a lot of bookings. Take some off first.");
  if (fresh.length) ok(await db().from("GroupTripBooked").insert(fresh.map((x) => ({ id: randomUUID(), tripId: t.id, optionId: o.id, ...x, ...by })) satisfies (Partial<BookedRow> & Source)[]));
  return n + fresh.length;
}

/** Add, change or take off what's booked. From the captain, or the company for its own. */
export async function bookedAct(t: TripRow, b: Record<string, unknown>, by: Source = CAPTAIN) {
  const o = await pickedOption(t), id = typeof b.id === "string" ? b.id : "";
  if (!o.startDate) throw new ApiError(409, "This trip needs dates before you can add bookings.");
  if (b.op === "remove") { const q = db().from("GroupTripBooked").delete().eq("id", id).eq("tripId", t.id); ok(await (by.quoteId ? q.eq("quoteId", by.quoteId) : q)); return; }
  if (b.op === "found") { await saveFound(t, b, by); return; }
  if (b.op !== "save") throw new ApiError(400, "Bad request.");
  if (id) {
    const q = db().from("GroupTripBooked").update({ ...clean(b.item, o), updatedAt: now() }).eq("id", id).eq("tripId", t.id).eq("optionId", o.id);
    const done = ok(await (by.quoteId ? q.eq("quoteId", by.quoteId) : q).select("id")) as unknown[];
    if (!done.length) throw new ApiError(404, "That's not here anymore. Refresh to see the latest.");
    return;
  }
  const x = clean(b.item, o), have = ok(await db().from("GroupTripBooked").select(COLS).eq("tripId", t.id).eq("optionId", o.id)) as BookedThing[];
  if (have.some((y) => y.kind === x.kind && y.day === x.day && y.title === x.title && [...(y.times ?? [])].sort().join() === x.times.join())) throw new ApiError(409, "That's already on the trip.");
  if (have.length >= MAX_THINGS) throw new ApiError(409, "That's a lot of bookings. Take some off first.");
  ok(await db().from("GroupTripBooked").insert({ id: randomUUID(), tripId: t.id, optionId: o.id, ...x, ...by }));
}

/** A bit of AI time per trip, so nobody can run up a bill by pasting all day. Returns a way to give it back. */
async function spendRead(t: TripRow) {
  const used = (ok(await db().from("GroupTrip").select("bookReads").eq("id", t.id).single()) as { bookReads: number }).bookReads;
  if (used >= MAX_READS) throw new ApiError(429, "We've read a lot of these for this trip. Add the rest by hand.");
  ok(await db().from("GroupTrip").update({ bookReads: used + 1 }).eq("id", t.id));
  return async () => { ok(await db().from("GroupTrip").update({ bookReads: used }).eq("id", t.id)); };
}

/** Each person's landing and takeoff. With connections, that's the last flight there and the first one home. */
function peopleFrom(flights: RawFlight[], o: OptionRow, golfers: GolferRow[], check: string[]): FoundTrip[] {
  const by = new Map<string, RawFlight[]>();
  for (const f of flights) if (f.way !== "other") { const k = (f.golfer ?? f.passenger).toLowerCase(); by.set(k, [...(by.get(k) ?? []), f]); }
  return [...by.values()].slice(0, 24).flatMap((fs) => {
    const named = golfers.filter((g) => g.name.toLowerCase() === (fs[0].golfer ?? "").trim().toLowerCase()), who = cleanName(fs[0].golfer ?? fs[0].passenger, 40).split(" ")[0] || "Someone";
    const last = fs.filter((f) => f.way === "there").sort((a, b) => ((a.land_day ?? a.leave_day ?? "") + (a.land_time ?? a.leave_time ?? "")).localeCompare((b.land_day ?? b.leave_day ?? "") + (b.land_time ?? b.leave_time ?? ""))).pop();
    const first = fs.filter((f) => f.way === "home").sort((a, b) => ((a.leave_day ?? "") + (a.leave_time ?? "")).localeCompare((b.leave_day ?? "") + (b.leave_time ?? "")))[0];
    const leg = (day: string | null, at: string | null, flight: string | null, airport: string | null, way: string): FoundLeg | null => {
      const d = cleanDate(day);
      if (!d) { check.push(`${who}'s flight ${way} has no date we could read.`); return null; }
      if (!near(d, o)) { check.push(`${who}'s flight ${way} is on ${d}, which isn't close to this trip.`); return null; }
      return { day: d, time: time(at), flight: text(flight, 30), airport };
    };
    const inn = last ? leg(last.land_day ?? last.leave_day, last.land_time, last.flight, last.to, "there") : null, out = first ? leg(first.leave_day, first.leave_time, first.flight, first.from, "home") : null;
    return inn || out ? [{ golferId: named.length === 1 ? named[0].id : null, who, in: inn, out }] : [];
  });
}

/** Reads one confirmation. Saves nothing. null when AI can't be reached. */
export async function readFound(t: TripRow, o: OptionRow, said: string, golfers: GolferRow[], sentBy: string | null): Promise<Found | null> {
  const refund = await spendRead(t);
  const got = await readConfirmation(said, { where: o.destName, start: o.startDate, end: o.endDate, courses: o.courses.map((c) => c.name), airport: DESTINATIONS.find((d) => d.slug === o.destSlug)?.airport, golfers: golfers.map((g) => g.name), sent_by: sentBy });
  if (!got) { await refund(); return null; }
  const check = [...got.check], items: Found["items"] = [], people = peopleFrom(got.flights, o, golfers, check);
  for (const x of got.items) {
    const day = cleanDate(x.day), title = cleanName(x.title, 90) || "Booking";
    try { items.push(clean({ ...x, day, endDay: x.end_day, endTime: x.end_time } satisfies Omit<RawFound, "day"> & Record<string, unknown>, o)); }
    catch (e) {
      // Still worth showing, with the part that doesn't work left for a person.
      const kind = BOOKED_KINDS.find((k) => k === x.kind);
      if (!kind || !(e instanceof ApiError)) continue;
      check.push(`${title}: ${!day ? "no date in the email, so pick the day." : `it says ${day}, which isn't part of this trip. Check the date.`}`);
      items.push({ kind, title, day: "", times: x.times.map(time).filter((v): v is string => !!v), endDay: null, endTime: null, courseId: null, address: text(x.address, 160), phone: text(x.phone, 40), note: text(x.note, 240), code: text(x.code, 60) });
    }
  }
  return { items, people, check: check.slice(0, 8) };
}

/** Read something pasted in, for a person to check. */
export async function readBooking(t: TripRow, raw: unknown, golfers: GolferRow[]): Promise<Found> {
  const o = await pickedOption(t), said = typeof raw === "string" ? raw.trim() : "";
  if (!o.startDate) throw new ApiError(409, "This trip needs dates before you can add bookings.");
  if (said.length < 30) throw new ApiError(400, "Paste the whole confirmation email.");
  const got = await readFound(t, o, said, golfers, null);
  if (!got) throw new ApiError(503, "We can't read emails right now. Add the details by hand, it only takes a minute.");
  if (!got.items.length && !got.people.length) throw new ApiError(422, "We didn't find a booking in that. Paste the confirmation itself, or add it by hand.");
  return got;
}

/** Everything a person checked and said yes to. */
export async function saveFound(t: TripRow, b: Record<string, unknown>, by: Source = CAPTAIN) {
  const o = await pickedOption(t), list = (Array.isArray(b.items) ? b.items : []).slice(0, 30).map((x) => clean(x, o)), golfers = new Set((ok(await db().from("GroupTripGolfer").select("id").eq("tripId", t.id)) as { id: string }[]).map((g) => g.id));
  const people = (Array.isArray(b.people) ? b.people as FoundTrip[] : []).slice(0, 24).filter((p) => p && (p.in || p.out));
  if (people.some((p) => !golfers.has(p.golferId ?? ""))) throw new ApiError(400, "Say who each flight is for.");
  if (!list.length && !people.length) throw new ApiError(400, "Nothing to add.");
  const n = await putItems(t, o, list, by);
  for (const p of people) await saveTravel(t, p.golferId!, { in: p.in && { ...p.in, how: "fly" }, out: p.out && { ...p.out, how: "fly" } }, true);
  if (!n && !people.length) throw new ApiError(409, "Those are already on the trip.");
}

// ── The company that won ────────────────────────────────────────────────────

/** The company's own additions, and what it needs to add more. Never what the captain booked elsewhere. */
export async function companyBooking(tripId: string, optionId: string, quoteId: string, rounds: number): Promise<CompanyBooking | null> {
  const o = ok(await db().from("GroupTripOption").select("*").eq("id", optionId).eq("tripId", tripId).maybeSingle()) as OptionRow | null;
  if (!o?.startDate) return null;
  const rows = ok(await db().from("GroupTripBooked").select("id,kind,day,times,endDay,endTime,title,courseId,address,phone,note,code").eq("tripId", tripId).eq("optionId", optionId).eq("quoteId", quoteId)) as BookedThing[];
  return { days: planDays(o.startDate, o.endDate), courses: o.courses, rounds, where: DESTINATIONS.find((d) => d.slug === o.destSlug)?.town ?? o.destName, booked: rows.map((b) => ({ ...b, times: [...(b.times ?? [])].sort() })).sort((a, b) => (a.day + (a.times[0] ?? "99")).localeCompare(b.day + (b.times[0] ?? "99"))) };
}

/** One golfer's way there and back. */
export async function saveTravel(t: TripRow, golferId: string, b: Record<string, unknown>, /** Leave the other direction alone if it isn't given. */ merge = false) {
  const o = await pickedOption(t);
  if (!o.startDate) throw new ApiError(409, "This trip needs dates first.");
  const leg = (way: "in" | "out") => {
    const x = b[way] as Record<string, unknown> | null | undefined;
    if (!x) return null;
    const how = x.how === "fly" || x.how === "drive" ? x.how : null, day = cleanDate(x.day);
    if (!how) throw new ApiError(400, "Flying or driving?");
    if (!day || !near(day, o)) throw new ApiError(400, `Check the day you ${way === "in" ? "get in" : "leave"}. It should be close to the trip.`);
    const airport = how === "fly" && typeof x.airport === "string" && /^[a-z]{3}$/i.test(x.airport.trim()) ? x.airport.trim().toUpperCase() : null;
    return { way, how, day, time: time(x.time), flight: how === "fly" ? text(x.flight, 30) : null, airport };
  };
  const legs = [leg("in"), leg("out")];
  if (!legs.some(Boolean) && b.remove !== true) throw new ApiError(400, "Add how you're getting there first.");
  const [i, h] = legs;
  if (i && h && h.day + (h.time ?? "99") < i.day + (i.time ?? "00")) throw new ApiError(400, "You're leaving before you get there. Check the days.");
  for (const way of ["in", "out"] as const) {
    const x = legs.find((y) => y?.way === way);
    if (x) ok(await db().from("GroupTripTravel").upsert({ id: randomUUID(), tripId: t.id, optionId: o.id, golferId, ...x, updatedAt: now() }, { onConflict: "golferId,optionId,way" }));
    else if (!merge) ok(await db().from("GroupTripTravel").delete().eq("golferId", golferId).eq("optionId", o.id).eq("way", way));
  }
}
