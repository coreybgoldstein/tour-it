import { NextResponse, type NextRequest } from "next/server";
import { nearTrip } from "@/lib/group-trip/near";

/** Which trips a course belongs to. Public facts only, so it can be cached. */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, num = (k: string) => { const v = q.get(k); return v && Number.isFinite(+v) ? +v : null; };
  return NextResponse.json({ trip: nearTrip((q.get("id") ?? "").slice(0, 80), num("lat"), num("lng")) }, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
