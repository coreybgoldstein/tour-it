import { NextResponse, type NextRequest } from "next/server";
import { asEngine, captainTrip, handle, limit, loadGolfers } from "@/lib/group-trip/server";
import { matchTrips } from "@/lib/group-trip/engine";

export const dynamic = "force-dynamic";
const nums = (v: string | null) => [0, 1, 2].map((i) => Math.min(9999, Math.max(0, parseInt(v?.split(",")[i] ?? "", 10) || 0)));

/** Three matched trips for the captain to look over before the group sees them. */
export const GET = (req: NextRequest, { params }: { params: Promise<{ slug: string }> }) => handle(async () => {
  limit(req, "gt-match", 60);
  const t = await captainTrip(req, (await params).slug);
  const golfers = await loadGolfers(t.id);
  const q = req.nextUrl.searchParams;
  return NextResponse.json(matchTrips(
    { golfers: golfers.map(asEngine), windows: t.windows, answers: t.answers }, nums(q.get("spot")), nums(q.get("swap"))));
});
