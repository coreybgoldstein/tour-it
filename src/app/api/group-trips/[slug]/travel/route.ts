import { NextResponse, type NextRequest } from "next/server";
import { saveTravel } from "@/lib/group-trip/bookedServer";
import { ApiError, body, captainView, claimGolfer, groupView, handle, isCaptain, limit, loadGolfers, loadTrip, setGolfer } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ slug: string }> };

/** Flights and drives. Each golfer adds their own, and the captain can fill one in for anybody. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-travel", 30);
  const t = await loadTrip((await params).slug);
  if (t.status !== "LOCKED") throw new ApiError(409, "Your captain reopened the vote. Refresh to see it.");
  const b = await body(req), golfers = await loadGolfers(t.id);
  if (b.asCaptain === true) {
    if (!isCaptain(req, t)) throw new ApiError(403, "Only the captain can do that.");
    const g = golfers.find((x) => x.id === b.golferId);
    if (!g) throw new ApiError(404, "They're not on this trip anymore. Refresh to see the latest.");
    await saveTravel(t, g.id, b);
    return NextResponse.json({ trip: await captainView(t) });
  }
  const me = await claimGolfer(req, t, golfers, b.golferId);
  await saveTravel(t, me.id, b);
  const res = NextResponse.json({ trip: await groupView(req, t, me.id) });
  if (me.secret) setGolfer(res, t.slug, me.id, me.secret);
  return res;
});
