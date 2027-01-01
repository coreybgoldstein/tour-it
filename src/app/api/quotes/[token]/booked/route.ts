import { NextResponse, type NextRequest } from "next/server";
import { companyBooks } from "@/lib/group-trip/companyBooks";
import { byToken, companyView } from "@/lib/group-trip/quotes";
import { body, handle, limit } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** The company that won adds tee times, rooms and rides from its private link. They go right on the trip page. */
export const POST = (req: NextRequest, { params }: { params: Promise<{ token: string }> }) => handle(async () => {
  limit(req, "gt-quote-booked", 30);
  const { token } = await params, b = await body(req), q = await byToken(token);
  if (b.op === "read") limit(req, "gt-read", 6);
  const found = await companyBooks(q, b);
  return NextResponse.json(found ? { found } : await companyView(await byToken(token)));
});
