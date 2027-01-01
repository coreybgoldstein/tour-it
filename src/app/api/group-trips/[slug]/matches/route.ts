import { NextResponse, type NextRequest } from "next/server";
import { asEngine, captainTrip, db, handle, limit, loadGolfers, ok, withSites } from "@/lib/group-trip/server";
import { matchTrips } from "@/lib/group-trip/engine";
import { TRIPS, type SavedPicks } from "@/lib/group-trip/types";
import { combine, totals } from "@/lib/group-trip/survey";
import { aiNote, aiPicks } from "@/lib/group-trip/ai";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const nums = (v: string | null) => Array.from({ length: TRIPS }, (_, i) => Math.min(9999, Math.max(0, parseInt(v?.split(",")[i] ?? "", 10) || 0)));

/**
 * The trips for the captain to look over before the group sees them.
 * `fresh=1` lets AI read the latest answers. Swaps reuse what it already chose.
 * `note=1` writes up the trip showing in slot 1 after a swap.
 */
export const GET = (req: NextRequest, { params }: { params: Promise<{ slug: string }> }) => handle(async () => {
  limit(req, "gt-match", 60);
  const t = await captainTrip(req, (await params).slug);
  const rows = await loadGolfers(t.id);
  const input = { golfers: rows.map((g) => ({ ...asEngine(g), handicap: g.handicap, isCaptain: g.isCaptain })), windows: t.windows, answers: combine(t.answers, rows), group: t.crewSize ? totals(rows) : undefined };
  const q = req.nextUrl.searchParams;

  const store = async (p: SavedPicks) => { ok(await db().from("GroupTrip").update({ aiPicks: p }).eq("id", t.id)); };
  const spot = nums(q.get("spot")), swap = nums(q.get("swap"));

  let ai = t.aiPicks;
  const slot = q.get("note");
  if (slot != null) {
    const { picks, chosen } = matchTrips(input, spot, swap, ai);
    const i = parseInt(slot, 10), c = chosen[i];
    if (!c) return NextResponse.json({ note: null });
    return NextResponse.json({ note: picks[i].ai ?? (ai?.picks.length ? await aiNote(input, c, ai, store) : null) ?? picks[i].plain });
  }
  if (q.get("fresh") === "1") {
    ai = await aiPicks(input, t.aiPicks, store);
    // Fell back to the formula: clear old picks so the vote matches what's on screen.
    if (!ai && t.aiPicks?.picks.length) ok(await db().from("GroupTrip").update({ aiPicks: { ...t.aiPicks, key: "", summary: "", picks: [] } }).eq("id", t.id));
  }
  const usingAi = !!ai?.picks.length;
  const { picks, compared, destinations, mustPlayMissing, addedMustPlay, nearby } = matchTrips(input, spot, swap, ai);
  return NextResponse.json({ picks: picks.map((p) => ({ ...p, courses: withSites(p.courses) })), compared, destinations, mustPlayMissing, nearby, where: Array.isArray(input.answers.where) ? input.answers.where : [], ai: usingAi, summary: usingAi && !addedMustPlay ? ai!.summary : "" });
});
