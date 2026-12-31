import { NextResponse, type NextRequest } from "next/server";
import { asEngine, captainTrip, db, handle, limit, loadGolfers, ok } from "@/lib/group-trip/server";
import { matchTrips } from "@/lib/group-trip/engine";
import { aiPicks } from "@/lib/group-trip/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const nums = (v: string | null) => [0, 1, 2].map((i) => Math.min(9999, Math.max(0, parseInt(v?.split(",")[i] ?? "", 10) || 0)));

/**
 * Three trips for the captain to look over before the group sees them.
 * `fresh=1` lets AI read the latest answers. Swaps reuse what it already chose.
 */
export const GET = (req: NextRequest, { params }: { params: Promise<{ slug: string }> }) => handle(async () => {
  limit(req, "gt-match", 60);
  const t = await captainTrip(req, (await params).slug);
  const rows = await loadGolfers(t.id);
  const input = { golfers: rows.map((g) => ({ ...asEngine(g), handicap: g.handicap, isCaptain: g.isCaptain })), windows: t.windows, answers: t.answers };
  const q = req.nextUrl.searchParams;

  let ai = t.aiPicks;
  if (q.get("fresh") === "1") {
    ai = await aiPicks(input, t.aiPicks, async (p) => { ok(await db().from("GroupTrip").update({ aiPicks: p }).eq("id", t.id)); });
    // Fell back to the formula: clear old picks so the vote matches what's on screen.
    if (!ai && t.aiPicks?.picks.length) ok(await db().from("GroupTrip").update({ aiPicks: { ...t.aiPicks, key: "", summary: "", picks: [] } }).eq("id", t.id));
  }
  const usingAi = !!ai?.picks.length;
  return NextResponse.json({ ...matchTrips(input, nums(q.get("spot")), nums(q.get("swap")), ai?.picks), ai: usingAi, summary: usingAi ? ai!.summary : "" });
});
