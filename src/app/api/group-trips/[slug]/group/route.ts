import { NextResponse, type NextRequest } from "next/server";
import {
  ApiError, MAX_DATES, MAX_GOLFERS, body, cleanWindows, cleanHome, cleanBudget, cleanCanMake, cleanHandicap, cleanName, db, groupView, handle, hash,
  isCaptain, limit, loadBallot, loadGolfers, loadTrip, myGolfer, newId, newSecret, now, ok, setGolfer,
} from "@/lib/group-trip/server";
import { todayIn, voteClosed } from "@/lib/group-trip/deadline";
import { day, span } from "@/lib/group-trip/format";
import { cleanSurvey } from "@/lib/group-trip/survey";
import { SITE } from "@/lib/group-trip/quotes";
import { captainEmail, needEmail, sayHello, tellCaptain } from "@/lib/group-trip/updates";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ slug: string }> };

/** What anyone with the group link sees. No login. */
export const GET = (req: NextRequest, { params }: Ctx) => handle(async () =>
  NextResponse.json({ trip: await groupView(req, await loadTrip((await params).slug)) }));

/** One golfer's answers and vote. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-answer", 30);
  const t = await loadTrip((await params).slug);
  if (t.status === "LOCKED") throw new ApiError(409, "Your captain already locked this trip in.");
  const b = await body(req);
  const golfers = await loadGolfers(t.id);
  const mine = myGolfer(req, t.slug, golfers);

  const them = mine ?? golfers.find((x) => x.id === b.golferId);
  if (them?.isCaptain && !isCaptain(req, t) && !mine) throw new ApiError(403, `${them.name} is the captain. Captains answer from the device they made the trip on.`);
  const mail = needEmail(t, them, b.email);

  // Work out the vote before writing anything.
  const { options } = await loadBallot(t.id);
  if (options.length && t.status === "VOTING" && voteClosed(t.voteDeadline)) {
    const captain = golfers.find((x) => x.isCaptain)?.name ?? "Your captain";
    throw new ApiError(409, `Voting closed on ${day(t.voteDeadline!, { month: "long", day: "numeric" })}. Ask ${captain} to give the group more time.`);
  }
  const wanted = Array.isArray(b.votes) ? [...new Set(b.votes)] : [];
  const votes = wanted.filter((id): id is string => options.some((o) => o.id === id)).slice(0, 3);
  if (wanted.length && !votes.length) throw new ApiError(409, "Your captain changed the trips. Refresh to see the new ones.");

  // Dates they'd rather do go on the list for everyone.
  const byName = golfers.find((x) => x.id === (mine?.id ?? b.golferId))?.name ?? cleanName(b.newName), can: Record<string, unknown> = { ...(b.canMake && typeof b.canMake === "object" ? b.canMake : {}) };
  const added = cleanWindows(b.suggest).filter((w) => w.start && w.end && w.start >= todayIn()).slice(0, 2).flatMap((w) => {
    const same = t.windows.find((x) => x.start === w.start && x.end === w.end);
    can[same?.id ?? w.id] = true;
    return same || t.windows.some((x) => x.id === w.id) ? [] : [{ id: w.id, start: w.start, end: w.end, by: byName }];
  }).slice(0, Math.max(0, MAX_DATES - t.windows.length));
  t.windows = [...t.windows, ...added];

  const answers = {
    homeAirport: cleanHome(b.homeAirport), handicap: cleanHandicap(b.handicap), maxBudget: cleanBudget(b.maxBudget),
    canMake: cleanCanMake(can, t.windows), answeredAt: now(), updatedAt: now(), ...mail.row,
    ...(t.crewSize && t.status === "SETUP" && b.survey ? { survey: cleanSurvey(b.survey) } : {}),
  };

  let id: string, secret: string | null = null;
  const g = typeof b.golferId === "string" ? golfers.find((x) => x.id === b.golferId) : undefined;
  if (g) {
    id = g.id;
    if (mine?.id === g.id) {
      ok(await db().from("GroupTripGolfer").update(answers).eq("id", id));
    } else {
      if (mine) throw new ApiError(409, `You already answered as ${mine.name} on this phone.`);
      if (g.isCaptain && !isCaptain(req, t)) throw new ApiError(403, `${g.name} is the captain. Captains answer from the device they made the trip on.`);
      secret = newSecret();
      // Only one phone can win an unclaimed name.
      const won = ok(await db().from("GroupTripGolfer").update({ ...answers, claimHash: hash(secret) }).eq("id", id).is("claimHash", null).select("id"));
      if (!won?.length) throw new ApiError(409, `Someone already answered as ${g.name}. If that wasn't you, ask your captain to reset it.`);
    }
  } else {
    const name = cleanName(b.newName);
    if (!name) throw new ApiError(400, "Pick your name first.");
    if (mine) throw new ApiError(409, `You already answered as ${mine.name} on this phone.`);
    if (golfers.some((x) => x.name.toLowerCase() === name.toLowerCase())) throw new ApiError(409, `${name} is already on the list. Tap that name, or add a last initial.`);
    if (golfers.length >= MAX_GOLFERS) throw new ApiError(409, "This group is full. Ask your captain to make room.");
    id = newId();
    secret = newSecret();
    ok(await db().from("GroupTripGolfer").insert({ id, tripId: t.id, name, sortOrder: golfers.length, claimHash: hash(secret), ...answers }));
  }

  if (them?.isCaptain && mail.changed) await captainEmail(t, mail.email);
  else if (mail.changed) await sayHello(t, mail.email);

  if (added.length) {
    ok(await db().from("GroupTrip").update({ windows: t.windows, updatedAt: now() }).eq("id", t.id));
    const when = added.map((w) => span(w.start, w.end)).join(" and ");
    await tellCaptain(t, { short: `${byName} suggested ${when}.`, subject: "New dates for your golf trip", text: `${byName} suggested ${when}, and we've added it to the list. Your group can now confirm whether it works for them.\n\n${req.nextUrl.origin}/plan/${t.slug}\n\nTour It` }).catch((e) => console.error("[group-trips] dates note", e));
  }
  if (options.length) {
    ok(await db().from("GroupTripVote").delete().eq("golferId", id));
    if (votes.length) ok(await db().from("GroupTripVote").insert(votes.map((optionId, i) => ({ id: newId(), tripId: t.id, golferId: id, optionId, rank: i + 1 }))));
  }

  // The last one in. Nothing left to wait for, so tell the captain.
  const replied = golfers.filter((x) => x.answeredAt).length, fresh = !golfers.find((x) => x.id === id)?.answeredAt;
  if (t.crewSize && t.status === "SETUP" && fresh && replied + 1 === t.crewSize) {
    await tellCaptain(t, { short: `Everyone has replied for ${t.name}. See your trips:`, subject: `${t.name}: everyone has replied`, text: `All ${t.crewSize} replies are in for ${t.name}. Your recommended trips are ready to review.\n\n${SITE()}/plan/${t.slug}\n\nCorey\nTour It` }).catch((e) => console.error("[group-trips] all in", e));
  }

  const res = NextResponse.json({ trip: await groupView(req, t, id) });
  if (secret) setGolfer(res, t.slug, id, secret);
  return res;
});
