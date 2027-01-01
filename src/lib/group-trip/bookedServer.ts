import "server-only";
import { randomUUID } from "crypto";
import { sameCourse } from "./booked";
import { readConfirmation, type RawFound } from "./confirm";
import { shiftDay } from "./deadline";
import { pickedOption } from "./planServer";
import { ApiError, cleanDate, cleanName, db, now, ok, type GolferRow, type OptionRow, type TripRow } from "./server";
import { BOOKED_KINDS, type BookedThing, type Found, type TravelLegView } from "./types";

// What's booked, and how everyone gets there. Both hang off the option that
// was locked in, so if the group votes again the old details don't tag along.

const MAX_THINGS = 40, MAX_TEES = 10, MAX_READS = 25, SLACK = 2; // days either side of the trip, for people who come early
type BookedRow = BookedThing & { tripId: string; optionId: string };
type TravelRow = Omit<TravelLegView, "name">;
const COLS = "id,kind,day,times,endDay,endTime,title,courseId,address,phone,note,code";

const time = (v: unknown) => (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : null);
const text = (v: unknown, max: number) => cleanName(v, max) || null;
const near = (d: string | null, o: OptionRow, slack = SLACK) => !!d && d >= shiftDay(o.startDate, -slack) && d <= shiftDay(o.endDate, slack);

/** Confirmation numbers only go to the captain. Anyone holding one could change the booking. */
export async function bookedView(t: TripRow, o: OptionRow | null, captain: boolean): Promise<BookedThing[]> {
  if (!o || t.status !== "LOCKED") return [];
  const rows = ok(await db().from("GroupTripBooked").select(COLS).eq("tripId", t.id).eq("optionId", o.id)) as BookedThing[];
  return rows.map((b) => ({ ...b, times: [...(b.times ?? [])].sort(), code: captain ? b.code : null }))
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

/** Captain only: add, change or take off what's booked. */
export async function bookedAct(t: TripRow, b: Record<string, unknown>) {
  const o = await pickedOption(t), id = typeof b.id === "string" ? b.id : "";
  if (!o.startDate) throw new ApiError(409, "This trip needs dates before you can add bookings.");
  if (b.op === "remove") { ok(await db().from("GroupTripBooked").delete().eq("id", id).eq("tripId", t.id)); return; }
  if (b.op !== "save") throw new ApiError(400, "Bad request.");
  if (id) {
    const done = ok(await db().from("GroupTripBooked").update({ ...clean(b.item, o), updatedAt: now() }).eq("id", id).eq("tripId", t.id).eq("optionId", o.id).select("id")) as unknown[];
    if (!done.length) throw new ApiError(404, "That's not here anymore. Refresh to see the latest.");
    return;
  }
  const list = (Array.isArray(b.items) ? b.items : [b.item]).slice(0, 30).map((x) => clean(x, o));
  if (!list.length) throw new ApiError(400, "Nothing to add.");
  const have = await bookedView(t, o, true);
  // Pasting the same email twice shouldn't double everything up.
  const fresh = list.filter((x) => !have.some((y) => y.kind === x.kind && y.day === x.day && y.title === x.title && y.times.join() === x.times.join()));
  if (!fresh.length) throw new ApiError(409, "Those are already on the trip.");
  if (have.length + fresh.length > MAX_THINGS) throw new ApiError(409, "That's a lot of bookings. Take some off first.");
  ok(await db().from("GroupTripBooked").insert(fresh.map((x) => ({ id: randomUUID(), tripId: t.id, optionId: o.id, ...x })) satisfies Partial<BookedRow>[]));
}

/** Captain only: read a pasted confirmation. Saves nothing. */
export async function readBooking(t: TripRow, raw: unknown): Promise<Found> {
  const o = await pickedOption(t), said = typeof raw === "string" ? raw.trim() : "";
  if (!o.startDate) throw new ApiError(409, "This trip needs dates before you can add bookings.");
  if (said.length < 30) throw new ApiError(400, "Paste the whole confirmation email.");
  const used = (ok(await db().from("GroupTrip").select("bookReads").eq("id", t.id).single()) as { bookReads: number }).bookReads;
  if (used >= MAX_READS) throw new ApiError(429, "We've read a lot of these for this trip. Add the rest by hand.");
  ok(await db().from("GroupTrip").update({ bookReads: used + 1 }).eq("id", t.id));
  const got = await readConfirmation(said, { where: o.destName, start: o.startDate, end: o.endDate, courses: o.courses.map((c) => c.name) });
  if (!got) ok(await db().from("GroupTrip").update({ bookReads: used }).eq("id", t.id)); // didn't cost anything
  if (!got) throw new ApiError(503, "We can't read emails right now. Add the details by hand, it only takes a minute.");
  const check = [...got.check], items: Found["items"] = [];
  for (const x of got.items) {
    const day = cleanDate(x.day), title = cleanName(x.title, 90) || "Booking";
    try { items.push(clean({ ...x, day, endDay: x.end_day, endTime: x.end_time } satisfies Omit<RawFound, "day"> & Record<string, unknown>, o)); }
    catch (e) {
      // Still worth showing, with the part that doesn't work left for the captain.
      const kind = BOOKED_KINDS.find((k) => k === x.kind);
      if (!kind || !(e instanceof ApiError)) continue;
      check.push(`${title}: ${!day ? "no date in the email, so pick the day." : `it says ${day}, which isn't part of this trip. Check the date.`}`);
      items.push({ kind, title, day: "", times: x.times.map(time).filter((v): v is string => !!v), endDay: null, endTime: null, courseId: null, address: text(x.address, 160), phone: text(x.phone, 40), note: text(x.note, 240), code: text(x.code, 60) });
    }
  }
  if (!items.length) throw new ApiError(422, "We didn't find a booking in that. Paste the confirmation itself, or add it by hand.");
  return { items, check: check.slice(0, 8) };
}

/** One golfer's way there and back. */
export async function saveTravel(t: TripRow, golferId: string, b: Record<string, unknown>) {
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
    else ok(await db().from("GroupTripTravel").delete().eq("golferId", golferId).eq("optionId", o.id).eq("way", way));
  }
}
