import { NextResponse, type NextRequest } from "next/server";
import { answer, byToken, companyView, opened } from "@/lib/group-trip/quotes";
import { body, handle, limit } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ token: string }> };

/** One company's private quote request. The link is the key. */
export const GET = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-quote", 60);
  const q = await byToken((await params).token);
  await opened(q);
  return NextResponse.json(await companyView(q));
});
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-quote-send", 15);
  return NextResponse.json(await companyView(await answer((await params).token, await body(req))));
});
