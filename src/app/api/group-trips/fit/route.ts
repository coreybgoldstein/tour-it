import { NextResponse, type NextRequest } from "next/server";
import { inPlay } from "@/lib/group-trip/engine";
import { cleanAnswers } from "@/lib/group-trip/questions";
import { cleanHome, handle, limit } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";

/** How many golf areas still fit, while the captain fills in the setup. Saves nothing. */
export const POST = (req: NextRequest) => handle(async () => {
  limit(req, "gt-fit", 120);
  const b = (await req.json().catch(() => ({}))) as { answers?: unknown; homes?: unknown };
  const homes = (Array.isArray(b.homes) ? b.homes : []).slice(0, 24).map((h) => ({ homeAirport: cleanHome(h) }));
  return NextResponse.json(inPlay({ answers: cleanAnswers(b.answers), golfers: homes }));
});
