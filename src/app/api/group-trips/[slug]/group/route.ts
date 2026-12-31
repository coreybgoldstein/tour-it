import { NextResponse, type NextRequest } from "next/server";
import {
  ApiError, MAX_GOLFERS, body, cleanHome, cleanBudget, cleanCanMake, cleanHandicap, cleanName, db, groupView, handle, hash,
  isCaptain, limit, loadBallot, loadGolfers, loadTrip, myGolfer, newId, newSecret, now, ok, setGolfer,
} from "@/lib/group-trip/server";
import { voteClosed } from "@/lib/group-trip/deadline";
import { day } from "@/lib/group-trip/format";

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

  // Work out the vote before writing anything.
  const { options } = await loadBallot(t.id);
  if (options.length && t.status === "VOTING" && voteClosed(t.voteDeadline)) {
    const captain = golfers.find((x) => x.isCaptain)?.name ?? "Your captain";
    throw new ApiError(409, `Voting closed on ${day(t.voteDeadline!, { month: "long", day: "numeric" })}. Ask ${captain} to give the group more time.`);
  }
  const wanted = Array.isArray(b.votes) ? [...new Set(b.votes)] : [];
  const votes = wanted.filter((id): id is string => options.some((o) => o.id === id)).slice(0, 3);
  if (wanted.length && !votes.length) throw new ApiError(409, "Your captain changed the trips. Refresh to see the new ones.");

  const answers = {
    homeAirport: cleanHome(b.homeAirport), handicap: cleanHandicap(b.handicap), maxBudget: cleanBudget(b.maxBudget),
    canMake: cleanCanMake(b.canMake, t.windows), answeredAt: now(), updatedAt: now(),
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

  if (options.length) {
    ok(await db().from("GroupTripVote").delete().eq("golferId", id));
    if (votes.length) ok(await db().from("GroupTripVote").insert(votes.map((optionId, i) => ({ id: newId(), tripId: t.id, golferId: id, optionId, rank: i + 1 }))));
  }

  const res = NextResponse.json({ trip: await groupView(req, t, id) });
  if (secret) setGolfer(res, t.slug, id, secret);
  return res;
});
