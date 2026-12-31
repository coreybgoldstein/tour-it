import { NextResponse, type NextRequest } from "next/server";
import { companySays } from "@/lib/group-trip/messages";
import { byToken, companyView } from "@/lib/group-trip/quotes";
import { body, handle, limit } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";

/** A company writing to the captain from their private link. */
export const POST = (req: NextRequest, { params }: { params: Promise<{ token: string }> }) => handle(async () => {
  limit(req, "gt-quote-say", 10);
  const { token } = await params;
  await companySays(await byToken(token), (await body(req)).text);
  return NextResponse.json(await companyView(await byToken(token)));
});
