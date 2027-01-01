import { NextResponse, type NextRequest } from "next/server";
import { play } from "@/lib/group-trip/playServer";
import { ApiError, body, captainView, claimGolfer, groupView, handle, isCaptain, limit, loadGolfers, loadTrip, setGolfer } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ slug: string }> };

/** Scores, bets and who paid for what. Anyone on the trip can add to it. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-play", 90);
  const t = await loadTrip((await params).slug);
  if (t.status !== "LOCKED") throw new ApiError(409, "Your captain reopened the vote. Refresh to see it.");
  const b = await body(req), golfers = await loadGolfers(t.id);
  if (b.asCaptain === true) {
    if (!isCaptain(req, t)) throw new ApiError(403, "Only the captain can do that.");
    const view = (await captainView(t)).play, me = golfers.find((g) => g.isCaptain)?.id;
    if (!view || !me) throw new ApiError(409, "Refresh to see the latest.");
    await play(t, golfers, view, me, true, b);
    return NextResponse.json({ trip: await captainView(t) });
  }
  const me = await claimGolfer(req, t, golfers, b.as);
  const view = (await groupView(req, t, me.id)).play;
  if (!view) throw new ApiError(409, "Refresh to see the latest.");
  await play(t, golfers, view, me.id, false, b);
  const res = NextResponse.json({ trip: await groupView(req, t, me.id) });
  if (me.secret) setGolfer(res, t.slug, me.id, me.secret);
  return res;
});
