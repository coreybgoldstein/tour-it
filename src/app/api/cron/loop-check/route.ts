import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/group-trip/server";
import { matchTrips } from "@/lib/group-trip/engine";
import { shiftDay, todayIn } from "@/lib/group-trip/deadline";
import { tellOwner } from "@/lib/group-trip/mail";

// Tiger, the daily quality check. Walks the trip planner loop without
// touching real data or paying for AI: database, the trip formula on a sample
// crew, the pages a captain and the group open, and the keys email and AI need.
// Quiet when everything passes. Emails Corey the moment something doesn't.

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Check = { name: string; ok: boolean; detail: string };

async function page(url: string) {
  const r = await fetch(url, { cache: "no-store", redirect: "follow", signal: AbortSignal.timeout(15_000) });
  return r.status;
}

export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const checks: Check[] = [];
  const run = async (name: string, fn: () => Promise<string>) => {
    try { checks.push({ name, ok: true, detail: await fn() }); }
    catch (e) { checks.push({ name, ok: false, detail: e instanceof Error ? e.message : String(e) }); }
  };

  await run("Database", async () => {
    const { count, error } = await db().from("GroupTrip").select("id", { count: "exact", head: true });
    if (error) throw new Error(error.message);
    return `${count ?? 0} group trips`;
  });

  await run("Trip formula", async () => {
    // A sample crew of four, a long weekend about two months out.
    const start = shiftDay(todayIn(), 60), end = shiftDay(start, 3);
    const golfers = [["Sam", "JFK"], ["Alex", "ORD"], ["Jo", "ATL"], ["Pat", "DFW"]].map(([name, home], i) => ({
      id: `check-${i}`, name, homeAirport: home, maxBudget: null, canMake: {}, handicap: null, isCaptain: i === 0,
    }));
    const { picks, compared } = matchTrips({ golfers, windows: [{ id: "w1", start, end }], answers: { rounds: 3, target: 2000 } });
    if (picks.length < 3) throw new Error(`Only ${picks.length} trips came back (compared ${compared})`);
    const bad = picks.filter((p) => !p.courses.length || !(p.avgCost > 0));
    if (bad.length) throw new Error(`${bad.map((p) => p.destName).join(", ")} came back with no courses or no price`);
    return picks.map((p) => p.destName).join(", ");
  });

  await run("Trips abroad", async () => {
    const start = shiftDay(todayIn(), 150), end = shiftDay(start, 6);
    const golfers = [["Sam", "JFK"], ["Alex", "ORD"]].map(([name, home], i) => ({
      id: `check-${i}`, name, homeAirport: home, maxBudget: null, canMake: {}, handicap: null, isCaptain: i === 0,
    }));
    const { picks } = matchTrips({ golfers, windows: [{ id: "w1", start, end }], answers: { rounds: 3, abroad: ["Scotland", "Ireland"] } });
    if (picks.length < 3 || picks.some((p) => !(p.avgCost > 0))) throw new Error(`Only ${picks.length} good trips came back`);
    return picks.map((p) => p.destName).join(", ");
  });

  const origin = req.nextUrl.origin;
  for (const path of ["/", "/plan", "/scout"]) {
    await run(`Page ${path}`, async () => {
      const status = await page(`${origin}${path}`);
      if (status !== 200) throw new Error(`Returned ${status}`);
      return "200";
    });
  }

  await run("Keys", async () => {
    const missing = ["RESEND_API_KEY", "ANTHROPIC_API_KEY", "SUPABASE_SERVICE_ROLE_KEY"].filter((k) => !process.env[k]);
    if (missing.length) throw new Error(`Missing ${missing.join(", ")}`);
    return "Email, AI and database keys are set";
  });

  const failed = checks.filter((c) => !c.ok);
  if (failed.length) {
    await tellOwner(
      `Tour It loop check: ${failed.length} ${failed.length === 1 ? "problem" : "problems"}`,
      [`The daily check of the trip planner found ${failed.length === 1 ? "a problem" : "problems"} on ${origin}:`, "",
        ...failed.map((c) => `- ${c.name}: ${c.detail}`), "", "Everything else passed:",
        ...checks.filter((c) => c.ok).map((c) => `- ${c.name}: ${c.detail}`)].join("\n"),
    );
  }
  return NextResponse.json({ ok: !failed.length, checks });
}
