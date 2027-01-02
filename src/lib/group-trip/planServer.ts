import "server-only";
import { randomUUID } from "crypto";
import { withBooked } from "./booked";
import { DESTINATIONS } from "./allDestinations";
import { groupOvernight } from "./flights";
import { draftPlan, planDays, sortPlan } from "./plan";
import { ApiError, cleanName, db, now, ok, type GolferRow, type OptionRow, type TripRow } from "./server";
import { PARTS, PLAN_KINDS, type BookedThing, type BookingView, type Offer, type PlanItem, type PlanView } from "./types";

type NoteRow = { id: string; golferId: string; itemId: string | null; day: string | null; vote: number; text: string | null; createdAt: string };
const MAX_ITEMS = 80, MAX_IDEAS = 12;
const line = (v: unknown, max: number) => cleanName(v, max);

export async function pickedOption(t: TripRow) {
  if (t.status !== "LOCKED" || !t.pickedOptionId) throw new ApiError(409, "Lock in a trip first.");
  const o = ok(await db().from("GroupTripOption").select("*").eq("id", t.pickedOptionId).eq("tripId", t.id).maybeSingle()) as OptionRow | null;
  if (!o) throw new ApiError(404, "We can't find that trip. Refresh and try again.");
  return o;
}
/** The captain's version, or our draft until they change something. */
const current = (t: TripRow, o: OptionRow, homes: (string | null)[]) => (t.plan?.optionId === o.id ? t.plan.items
  : draftPlan(o, t.answers, groupOvernight(homes, DESTINATIONS.find((d) => d.slug === o.destSlug)?.airport ?? "", t.answers.zone)));
const homesOf = async (tripId: string) => (ok(await db().from("GroupTripGolfer").select("homeAirport").eq("tripId", tripId)) as { homeAirport: string | null }[]).map((g) => g.homeAirport);

export async function planView(t: TripRow, o: OptionRow | null, golfers: GolferRow[], me: string | null, booked: BookedThing[] = []): Promise<PlanView | null> {
  if (!o || t.status !== "LOCKED") return null;
  const days = planDays(o.startDate, o.endDate);
  if (days.length < 2) return null;
  const rows = ok(await db().from("GroupTripPlanNote").select("id,golferId,itemId,day,vote,text,createdAt").eq("tripId", t.id).eq("optionId", o.id).order("createdAt")) as NoteRow[];
  const items = withBooked(sortPlan(current(t, o, golfers.map((g) => g.homeAirport))), booked, days), name = new Map(golfers.map((g) => [g.id, g.name]));
  return {
    days, items, draft: t.plan?.optionId !== o.id,
    notes: rows.filter((n) => name.has(n.golferId) && (n.itemId ? items.some((x) => x.id === n.itemId) : days.includes(n.day ?? "")))
      .map((n) => ({ id: n.id, name: name.get(n.golferId)!, mine: n.golferId === me, itemId: n.itemId, day: n.day, vote: n.vote, text: n.text })),
  };
}

function cleanItem(raw: unknown, days: string[]): Omit<PlanItem, "id"> {
  const x = (raw ?? {}) as Record<string, unknown>, title = line(x.title, 90);
  const part = PARTS.find((p) => p === x.part), kind = PLAN_KINDS.find((k) => k === x.kind);
  if (!title) throw new ApiError(400, "Say what it is first.");
  if (!part || !kind || typeof x.day !== "string" || !days.includes(x.day)) throw new ApiError(400, "Pick a day and time that's part of the trip.");
  return { title, note: line(x.note, 240), part, kind, day: x.day };
}

/** Captain only. */
export async function planAct(t: TripRow, b: Record<string, unknown>) {
  const o = await pickedOption(t), days = planDays(o.startDate, o.endDate), id = typeof b.id === "string" ? b.id : "";
  if (days.length < 2) throw new ApiError(409, "This trip needs dates before it can have a day by day.");
  const save = async (items: PlanItem[] | null) => ok(await db().from("GroupTrip").update({ plan: items && { optionId: o.id, items }, updatedAt: now() }).eq("id", t.id));
  const drop = (noteId: string) => db().from("GroupTripPlanNote").delete().eq("id", noteId).eq("tripId", t.id);
  const items = current(t, o, await homesOf(t.id));
  const add = (x: Omit<PlanItem, "id">) => {
    if (items.length >= MAX_ITEMS) throw new ApiError(409, "That's a full trip already. Take something off first.");
    return save(sortPlan([...items, { id: `c-${randomUUID().slice(0, 8)}`, ...x }]));
  };
  switch (b.op) {
    case "save": {
      const x = cleanItem(b.item, days);
      if (!id) { await add(x); break; }
      if (!items.some((y) => y.id === id)) throw new ApiError(404, "That's not on the plan anymore. Refresh to see the latest.");
      await save(sortPlan(items.map((y) => (y.id === id ? { id, ...x } : y))));
      break;
    }
    case "remove":
      await save(items.filter((y) => y.id !== id));
      ok(await db().from("GroupTripPlanNote").delete().eq("tripId", t.id).eq("optionId", o.id).eq("itemId", id));
      break;
    case "reset": await save(null); break;
    case "useIdea": {
      const n = ok(await db().from("GroupTripPlanNote").select("*").eq("id", id).eq("tripId", t.id).eq("optionId", o.id).is("itemId", null).maybeSingle()) as NoteRow | null;
      if (!n?.text || !n.day) throw new ApiError(404, "That idea is gone. Refresh to see the latest.");
      const who = ok(await db().from("GroupTripGolfer").select("name").eq("id", n.golferId).maybeSingle()) as { name: string } | null;
      await add({ day: n.day, part: "evening", kind: "fun", title: n.text.slice(0, 90), note: who ? `${who.name}'s idea.` : "" });
      ok(await drop(id));
      break;
    }
    case "dropIdea": ok(await drop(id)); break;
    default: throw new ApiError(400, "Bad request.");
  }
}

/** Anyone in the group: a thumb or comment on one thing, or an idea for a day. */
export async function weighIn(t: TripRow, golferId: string, b: Record<string, unknown>) {
  const o = await pickedOption(t), days = planDays(o.startDate, o.endDate), text = line(b.text, 200) || null;
  const mine = () => db().from("GroupTripPlanNote").select("id,itemId,vote,text").eq("golferId", golferId).eq("optionId", o.id);
  if (typeof b.remove === "string") { ok(await db().from("GroupTripPlanNote").delete().eq("id", b.remove).eq("golferId", golferId)); return; }
  if (typeof b.itemId === "string") {
    if (!current(t, o, await homesOf(t.id)).some((x) => x.id === b.itemId)) throw new ApiError(404, "Your captain changed that one. Refresh to see the latest.");
    const old = (ok(await mine().eq("itemId", b.itemId)) as { id: string; vote: number; text: string | null }[])[0];
    const vote = b.vote === undefined ? old?.vote ?? 0 : b.vote === 1 || b.vote === -1 ? b.vote : 0, say = b.text === undefined ? old?.text ?? null : text;
    if (old && !vote && !say) ok(await db().from("GroupTripPlanNote").delete().eq("id", old.id));
    else if (old) ok(await db().from("GroupTripPlanNote").update({ vote, text: say, updatedAt: now() }).eq("id", old.id));
    else if (vote || say) {
      const { error } = await db().from("GroupTripPlanNote").insert({ id: randomUUID(), tripId: t.id, optionId: o.id, golferId, itemId: b.itemId, vote, text: say });
      if (error && error.code !== "23505") throw new Error(error.message); // two quick taps: the first one counts
    }
    return;
  }
  if (typeof b.day !== "string" || !days.includes(b.day)) throw new ApiError(400, "Pick a day on the trip.");
  if (!text) throw new ApiError(400, "Type your idea first.");
  if ((ok(await mine().is("itemId", null)) as unknown[]).length >= MAX_IDEAS) throw new ApiError(409, "That's plenty of ideas. Take one down to add another.");
  ok(await db().from("GroupTripPlanNote").insert({ id: randomUUID(), tripId: t.id, optionId: o.id, golferId, day: b.day, vote: 0, text }));
}

/** Where booking stands, for the group. No offers, only what the captain settled on. */
export async function bookingView(t: TripRow): Promise<BookingView | null> {
  if (t.status !== "LOCKED" || !t.pickedOptionId) return null;
  const rows = ok(await db().from("GroupTripQuote").select("status,offer,partner:TripPartner(name)").eq("tripId", t.id).eq("optionId", t.pickedOptionId).neq("status", "SKIPPED")) as unknown as { status: string; offer: Offer | null; partner: { name: string } }[];
  const won = rows.find((x) => x.status === "CHOSEN" && x.offer);
  return {
    by: won ? "company" : t.bookBy ?? (rows.length ? "company" : null), asked: rows.length, quoted: rows.filter((x) => x.offer).length,
    won: won ? { company: won.partner.name, price: won.offer!.price, includes: won.offer!.includes, deposit: won.offer!.deposit } : null,
  };
}
