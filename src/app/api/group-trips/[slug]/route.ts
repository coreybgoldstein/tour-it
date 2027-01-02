import { NextResponse, type NextRequest } from "next/server";
import {
  ApiError, accountKey, asEngine, body, cleanWindows, isCaptain, MAX_DATES, signedIn, captainKey, captainTrip, captainView, cleanSetup, db, handle, keyMatches, limit,
  hash, loadBallot, loadGolfers, loadTrip, newId, newSecret, newSlug, now, ok, setCaptain, type TripRow,
} from "@/lib/group-trip/server";
import { matchTrips, onDates } from "@/lib/group-trip/engine";
import { TRIPS } from "@/lib/group-trip/types";
import { combine } from "@/lib/group-trip/survey";
import { captainSays } from "@/lib/group-trip/messages";
import { captainEmail, welcomeCaptain, autoTell, captainUpdate, notCaptain } from "@/lib/group-trip/updates";
import { askForQuotes, chooseQuote, cleanEmail } from "@/lib/group-trip/quotes";
import { bookedAct, readBooking } from "@/lib/group-trip/bookedServer";
import { inboxAct } from "@/lib/group-trip/inbox";
import { nextYear } from "@/lib/group-trip/playServer";
import { planAct } from "@/lib/group-trip/planServer";
import { shiftDay, todayIn, voteClosed } from "@/lib/group-trip/deadline";
import { day, span } from "@/lib/group-trip/format";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
type Ctx = { params: Promise<{ slug: string }> };

/** Everything on the captain's page. */
export const GET = (req: NextRequest, { params }: Ctx) => handle(async () => {
  const t = await captainTrip(req, (await params).slug);
  return NextResponse.json({ trip: await captainView(t), captainKey: captainKey(req, t.slug) });
});

/** Save setup answers and crew. */
export const PATCH = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-save", 90);
  const t = await captainTrip(req, (await params).slug);
  const s = cleanSetup(await body(req));
  const have = await loadGolfers(t.id);
  const byId = new Map(have.map((g) => [g.id, g]));
  const ts = now();

  ok(await db().from("GroupTrip").update({
    name: s.name, answers: s.answers, windows: s.windows, voteDeadline: s.voteDeadline, updatedAt: ts,
  }).eq("id", t.id));

  const results = await Promise.all(s.golfers.map((g, i) => {
    const old = byId.get(g.id);
    if (!old) return db().from("GroupTripGolfer").insert({ ...g, tripId: t.id, sortOrder: i, updatedAt: ts });
    // Once a golfer has answered for himself, his own answers win.
    const row = old.answeredAt ? { name: g.name, sortOrder: i, updatedAt: ts } : { name: g.name, homeAirport: g.homeAirport, handicap: g.handicap, canMake: g.canMake, sortOrder: i, updatedAt: ts };
    return db().from("GroupTripGolfer").update(row).eq("id", g.id).eq("tripId", t.id);
  }));
  results.forEach(ok);
  return NextResponse.json({ ok: true });
});

async function sendOptions(t: TripRow, b: Record<string, unknown>) {
  if (t.status !== "SETUP") throw new ApiError(409, "Your group already has trips to vote on.");
  const nums = (v: unknown) => Array.from({ length: TRIPS }, (_, i) => (Array.isArray(v) && Number.isInteger(v[i]) && v[i] >= 0 ? Math.min(v[i], 9999) : 0));
  const golfers = await loadGolfers(t.id);
  const { picks } = matchTrips({ golfers: golfers.map(asEngine), windows: t.windows, answers: combine(t.answers, golfers) }, nums(b.spot), nums(b.swap), t.aiPicks);
  if (!picks.length) throw new ApiError(409, "Nothing fits yet, so there's nothing to send.");
  // The captain saw these destinations. If answers moved underneath him, stop.
  const seen = Array.isArray(b.seen) ? b.seen : [];
  if (picks.map((p) => p.destSlug).join() !== seen.join()) throw new ApiError(409, "Someone just answered and the matches changed. Take another look, then send.");
  ok(await db().from("GroupTripOption").delete().eq("tripId", t.id));
  ok(await db().from("GroupTripOption").insert(picks.map((p, i) => ({
    id: crypto.randomUUID(), tripId: t.id, sortOrder: i, label: p.label, destSlug: p.destSlug, destName: p.destName,
    startDate: p.start, endDate: p.end, courses: p.courses, baseCost: p.baseCost, avgCost: p.avgCost, costs: p.costs, aiNote: p.ai ?? p.plain,
  }))));
  ok(await db().from("GroupTrip").update({ status: "VOTING", sentAt: now(), updatedAt: now(), pickedOptionId: null }).eq("id", t.id));
}

/** Captain actions. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-act", 40);
  const { slug } = await params;
  const b = await body(req);

  // Opening the private captain link on another device.
  if (b.action === "open") {
    const t = await loadTrip(slug);
    if (typeof b.key !== "string" || !keyMatches(b.key, t)) throw new ApiError(403, "That captain link isn't right. Copy it again from your other device.");
    const res = NextResponse.json({ ok: true });
    setCaptain(res, slug, b.key);
    return res;
  }

  // Signed in? Tie the trip to that account the first time, and let the account open it on any other device.
  if (b.action === "account") {
    const t = await loadTrip(slug), user = await signedIn(req);
    if (isCaptain(req, t)) {
      if (user && !t.captainUserId) ok(await db().from("GroupTrip").update({ captainUserId: user }).eq("id", t.id).is("captainUserId", null));
      return NextResponse.json({ ok: true, signedIn: !!user });
    }
    const res = NextResponse.json({ ok: !!user && user === t.captainUserId, signedIn: !!user });
    if (user && user === t.captainUserId) setCaptain(res, slug, accountKey(t)!);
    return res;
  }

  const t = await captainTrip(req, slug);
  const id = typeof b.id === "string" ? b.id : "";
  switch (b.action) {
    case "send":
      await sendOptions(t, b);
      // Everyone gets a date to answer by, even when the captain skipped it.
      if (!t.voteDeadline || voteClosed(t.voteDeadline)) { t.voteDeadline = shiftDay(todayIn(), 5); ok(await db().from("GroupTrip").update({ voteDeadline: t.voteDeadline, updatedAt: now() }).eq("id", t.id)); }
      await autoTell(t, { key: `ballot:${t.id}:${todayIn()}`, subject: "Your trip options are ready", text: `Your trip options are ready. Please rank your favorites by ${day(t.voteDeadline!, { weekday: "long", month: "long", day: "numeric" })}.`, who: notCaptain });
      break;
    case "reopen": // Scrap the ballot and go back to choosing trips.
      ok(await db().from("GroupTrip").update({ status: "SETUP", pickedOptionId: null, lockedAt: null, updatedAt: now() }).eq("id", t.id));
      ok(await db().from("GroupTripOption").delete().eq("tripId", t.id));
      break;
    case "lock": {
      const { options } = await loadBallot(t.id);
      const o = options.find((x) => x.id === id);
      if (!o) throw new ApiError(404, "That trip isn't on the ballot.");
      // The captain settles the dates now that everyone has said when they can go, so price it for those.
      const w = t.windows.find((x) => x.id === b.windowId && x.start && x.end);
      if (b.windowId && !w) throw new ApiError(409, "Those dates aren't on the list any more. Refresh and pick again.");
      if (w && (w.start !== o.startDate || w.end !== o.endDate)) {
        const at = onDates(o.destSlug, o.courses, w, { golfers: (await loadGolfers(t.id)).map(asEngine), answers: t.answers });
        ok(await db().from("GroupTripOption").update({ startDate: w.start, endDate: w.end, ...(at ?? {}) }).eq("id", o.id));
        o.startDate = w.start; o.endDate = w.end;
      }
      ok(await db().from("GroupTrip").update({ status: "LOCKED", pickedOptionId: id, lockedAt: now(), updatedAt: now() }).eq("id", t.id));
      await autoTell(t, { key: `lock:${t.id}:${id}`, subject: `Your trip is confirmed: ${o.destName}`, more: `The courses:\n\n${o.courses.map((c, i) => `${i + 1}. ${c.name}`).join("\n")}`, text: `Your group is going to ${o.destName}, ${span(o.startDate, o.endDate)}. View the itinerary and share any suggestions.`, who: notCaptain });
      break;
    }
    case "addDates": { // The captain thinks of another week after the vote went out.
      const [w] = cleanWindows([b.window]).filter((x) => x.start && x.end);
      if (!w || t.status === "LOCKED") throw new ApiError(400, "Pick the first and last day.");
      if (!t.windows.some((x) => x.start === w.start && x.end === w.end)) {
        if (t.windows.length >= MAX_DATES) throw new ApiError(409, "That's plenty of dates. Take one off before you add another.");
        ok(await db().from("GroupTrip").update({ windows: [...t.windows, { id: w.id, start: w.start, end: w.end }], updatedAt: now() }).eq("id", t.id));
      }
      break;
    }
    case "unlock":
      if (t.status !== "LOCKED") break;
      ok(await db().from("GroupTrip").update({ status: "VOTING", pickedOptionId: null, lockedAt: null, updatedAt: now() }).eq("id", t.id));
      if (!voteClosed(t.voteDeadline)) await autoTell(t, { key: `unlock:${t.id}:${todayIn()}`, subject: "Voting is open again", text: "Plans have changed, and voting has reopened. Please review your choices.", who: notCaptain });
      break;
    case "resetGolfer": // Wrong person tapped the name. Budget and phone go too, so the next person never sees it.
      ok(await db().from("GroupTripVote").delete().eq("golferId", id).eq("tripId", t.id));
      ok(await db().from("GroupTripTravel").delete().eq("golferId", id).eq("tripId", t.id));
      ok(await db().from("GroupTripGolfer").update({ claimHash: null, answeredAt: null, maxBudget: null, survey: null, phone: null, email: null, reachBy: null, reachOkAt: null, updatedAt: now() }).eq("id", id).eq("tripId", t.id));
      break;
    case "removeGolfer":
      ok(await db().from("GroupTripGolfer").delete().eq("id", id).eq("tripId", t.id).eq("isCaptain", false));
      break;
    case "emailLink": { // So a captain who loses their phone doesn't lose the trip.
      limit(req, "gt-mail", 4);
      const email = cleanEmail(b.email);
      if (!email) throw new ApiError(400, "Check that email address.");
      const key = captainKey(req, slug);
      if (!key) throw new ApiError(403, "Open this trip from your captain link first.");
      await captainEmail(t, email);
      const link = `${req.nextUrl.origin}/plan/${t.slug}#key=${key}`;
      await welcomeCaptain(email, t.slug, link, !!t.crewSize && t.status === "SETUP");
      break;
    }
    case "again": { // Run it back: a fresh trip with the same people.
      const key = newSecret(), id = newId(), { name, windows } = nextYear(t), slug = newSlug(name), at = now(), crew = await loadGolfers(t.id);
      ok(await db().from("GroupTrip").insert({ id, slug, captainKeyHash: hash(key), name, answers: t.answers, windows, updatedAt: at, captainUserId: t.captainUserId, contactEmail: t.contactEmail }));
      ok(await db().from("GroupTripGolfer").insert(crew.map((g, i) => ({ id: newId(), tripId: id, name: g.name, homeAirport: g.homeAirport, handicap: g.handicap, isCaptain: g.isCaptain, sortOrder: i, updatedAt: at, ...(g.isCaptain && t.contactEmail ? { email: t.contactEmail, reachBy: "email", reachOkAt: at } : {}) }))));
      const res = NextResponse.json({ slug });
      setCaptain(res, slug, key);
      return res;
    }
    case "extendVote": { // Deadline passed and someone's still out. Give them more days.
      if (t.status !== "VOTING") break;
      const days = typeof b.days === "number" && Number.isInteger(b.days) ? Math.min(14, Math.max(1, b.days)) : 2;
      const until = shiftDay(todayIn(), days), voted = new Set((await loadBallot(t.id)).votes.map((v) => v.golferId));
      ok(await db().from("GroupTrip").update({ voteDeadline: until, updatedAt: now() }).eq("id", t.id));
      await autoTell(t, { key: `extend:${t.id}:${until}`, subject: "More time to vote", text: `Voting now closes on ${day(until, { weekday: "long", month: "long", day: "numeric" })}. We'd still like to have yours.`, who: (g) => !g.isCaptain && !voted.has(g.id) });
      break;
    }
    case "tellGroup":
      limit(req, "gt-tell", 12);
      await captainUpdate(t, b.text);
      break;
    case "plan":
      await planAct(t, b);
      break;
    case "booked":
      await bookedAct(t, b);
      break;
    case "inbox":
      await inboxAct(t, b);
      break;
    case "readBooking": // Comes back for the captain to check. Nothing is saved yet.
      limit(req, "gt-read", 6);
      return NextResponse.json({ found: await readBooking(t, b.text, await loadGolfers(t.id)) });
    case "bookBy":
      if (b.by !== "company" && b.by !== "self") throw new ApiError(400, "Pick one of the two.");
      ok(await db().from("GroupTrip").update({ bookBy: b.by, updatedAt: now() }).eq("id", t.id));
      break;
    case "askQuotes":
      await askForQuotes(t, b);
      break;
    case "askCompany":
      limit(req, "gt-ask", 10);
      await captainSays(t, id, b.text);
      break;
    case "chooseQuote":
      await chooseQuote(t, id);
      break;
    default:
      throw new ApiError(400, "Bad request.");
  }
  return NextResponse.json({ trip: await captainView(await loadTrip(slug)) });
});
