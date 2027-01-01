import "server-only";
import { clocks } from "./booked";
import { bookedAct, putItems, readBooking, readFound, type Source } from "./bookedServer";
import { day } from "./format";
import { pickedOption } from "./planServer";
import { SITE, isOpen, type Full } from "./quotes";
import { ApiError, db, loadTrip, ok } from "./server";
import type { BookedThing, Found } from "./types";
import { once, tellCaptain } from "./updates";

// The company the group picked puts the real bookings in, so the captain
// doesn't have to. By form on their link, or just by replying to our email.

const source = (q: Full): Source => ({ addedBy: "company", quoteId: q.id });
const today = () => new Date().toISOString().slice(0, 10);

/** One heads-up a day while they're filling it in, and one for each tee time that moves. */
async function heads(q: Full, key: string, text: string) {
  if (!(await once(q.tripId, key))) return;
  await tellCaptain({ id: q.tripId, slug: q.trip.slug, contactEmail: q.trip.contactEmail }, {
    short: `${q.partner.name} ${text}. See it here:`, subject: `${q.partner.name} ${text}`,
    text: `${q.partner.name} ${text}. It's already on your trip page and the group's, so there's nothing for you to type in:\n${SITE()}/plan/${q.trip.slug}\n\nIf something looks wrong, message them on that page or fix it yourself.\n\nCorey\nTour It`,
  }).catch((e) => console.error("[group-trips] captain wasn't told", e instanceof Error ? e.message : e));
}

export async function companyBooks(q: Full, b: Record<string, unknown>): Promise<Found | null> {
  if (q.status !== "CHOSEN") throw new ApiError(409, "You can add bookings once the group picks you.");
  if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so the request is closed.");
  const t = await loadTrip(q.trip.slug);
  if (b.op === "read") { const f = await readBooking(t, b.text, []); return { ...f, people: [] }; }
  const old = typeof b.id === "string" ? (ok(await db().from("GroupTripBooked").select("kind,day,times").eq("id", b.id).eq("quoteId", q.id).maybeSingle()) as BookedThing | null) : null;
  await bookedAct(t, b.op === "found" ? { op: "found", items: b.items } : b, source(q));
  if (b.op === "remove") { await heads(q, `co-off:${q.id}:${b.id}`, "took a booking off your trip"); return null; }
  const now = old && (ok(await db().from("GroupTripBooked").select("kind,day,times,title").eq("id", b.id as string).maybeSingle()) as BookedThing | null);
  if (now?.kind === "tee" && (now.day !== old!.day || [...now.times].sort().join() !== [...(old!.times ?? [])].sort().join()))
    await heads(q, `co-moved:${b.id}:${now.day}:${now.times.join()}`, `changed your tee time at ${now.title} to ${day(now.day, { weekday: "long", month: "short", day: "numeric" })}${now.times.length ? `, ${clocks(now.times)}` : ""}`);
  else if (!old) await heads(q, `co-add:${q.id}:${today()}`, "is adding your bookings");
  return null;
}

/** They replied to our email after winning. If it's a confirmation, it goes on the page by itself. Returns how many it added. */
export async function companyMailed(q: Full, text: string) {
  if (q.status !== "CHOSEN" || !isOpen(q) || text.trim().length < 30) return 0;
  const t = await loadTrip(q.trip.slug), o = await pickedOption(t);
  const got = await readFound(t, o, text, [], null).catch((e) => { if (e instanceof ApiError) return null; throw e; });
  const sure = got?.items.filter((x) => x.day) ?? [], n = sure.length ? await putItems(t, o, sure, source(q)) : 0;
  if (n) await heads(q, `co-add:${q.id}:${today()}`, "is adding your bookings");
  return n;
}
