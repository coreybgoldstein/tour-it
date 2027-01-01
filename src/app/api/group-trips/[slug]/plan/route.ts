import { NextResponse, type NextRequest } from "next/server";
import { weighIn } from "@/lib/group-trip/planServer";
import { ApiError, body, claimGolfer, groupView, handle, limit, loadGolfers, loadTrip, setGolfer } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ slug: string }> };

/** The group weighing in on the day by day. No login: tap your name once and this phone is you. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-plan", 60);
  const t = await loadTrip((await params).slug);
  if (t.status !== "LOCKED") throw new ApiError(409, "Your captain reopened the vote. Refresh to see it.");
  const b = await body(req), golfers = await loadGolfers(t.id);
  const { id, secret } = await claimGolfer(req, t, golfers, b.golferId);
  await weighIn(t, id, b);
  const res = NextResponse.json({ trip: await groupView(req, t, id) });
  if (secret) setGolfer(res, t.slug, id, secret);
  return res;
});
