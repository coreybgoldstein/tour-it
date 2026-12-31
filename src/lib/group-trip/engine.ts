import { DESTINATIONS } from "./destinations";
import { nightsBetween } from "./format";
import { funFor, needsSchedule, wantedFun, type FunKind } from "./fun";
import { miles, travel } from "./travel";
import type { Answers, DateWindow, Destination, EngineGolfer, SavedPick, TravelLeg, TripCourse, TripPick } from "./types";

/** Fewer private budgets than this and a count could give someone away. */
export const MIN_BUDGETS = 3;
/** Keep options in different parts of the map. Relax only if that leaves gaps. */
const MIN_MILES_APART = [90, 40];
export const milesBetween = (a: Destination, b: Destination) =>
  miles(a.courses[0].lat, a.courses[0].lng, b.courses[0].lat, b.courses[0].lng);

const REGIONS: Record<string, string[]> = {
  Southeast: ["NC", "SC", "GA", "AL", "MS", "KY", "WV", "VA"], Florida: ["FL"],
  Northeast: ["NY", "MA", "VT", "CT", "ME"], Midwest: ["IL", "WI", "MI", "MO", "NE"],
  Southwest: ["AZ", "NV", "UT", "CA-S"], West: ["CA", "CA-S", "OR", "ID", "CO", "NV", "UT"], Hawaii: ["HI"],
};
const OFF_TAG: Record<string, string> = {
  Food: "food", Nightlife: "nightlife", Casino: "casino", Beach: "beach",
  Breweries: "breweries", Spa: "resort", "Early nights": "remote",
};
const STAY_RATE: Record<string, number> = { "Cheapest that works": 0.75, "Resort on the course": 1.35 };
const NIGHTLY = [0, 0, 95, 160, 250];

export type MatchInput = { golfers: EngineGolfer[]; windows: DateWindow[]; answers: Answers };
export type Candidate = {
  d: Destination; courses: TripCourse[]; w: DateWindow | null; nights: number;
  base: number; avg: number; legs: TravelLeg[]; canMake: number; quality: number;
  longest: number; guest: boolean; inSeason: boolean; score: number;
};

const list = (a: Answers, k: string) => (Array.isArray(a[k]) ? (a[k] as string[]) : []);
const num = (a: Answers, k: string) => (typeof a[k] === "number" ? (a[k] as number) : undefined);
const text = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).toLowerCase().trim() : "");
const key = (cs: TripCourse[]) => cs.map((c) => c.id).sort().join();

function combos(n: number, k: number) {
  const out: number[][] = [];
  const walk = (start: number, cur: number[]) => {
    if (cur.length === k) { out.push(cur); return; }
    for (let i = start; i < n; i++) walk(i + 1, [...cur, i]);
  };
  walk(0, []);
  return out;
}

export const validWindows = (ws: DateWindow[]) => ws.filter((w) => w.start && w.end && w.end >= w.start);

/** Per-person golf + lodging + local gas. Travel is added per golfer. */
function baseCost(d: Destination, courses: TripCourse[], rounds: number, nights: number, inSeason: boolean, a: Answers) {
  let fees = courses.reduce((s, c) => s + c.fee, 0);
  if (courses.length < rounds) fees *= rounds / courses.length;
  const stays = list(a, "stay").map((x) => STAY_RATE[x] ?? 1);
  const stay = stays.length ? stays.reduce((x, y) => x + y, 0) / stays.length : 1;
  const nightly = (NIGHTLY[d.lodging] ?? 160)
    * stay
    * (list(a, "share")[0] === "Own room" ? 1.4 : 1)
    + (courses.some((c) => c.guest) ? 70 : 0);
  return fees * (inSeason ? 1 : 0.75) + nights * nightly + 20 * nights;
}

function search({ golfers, windows, answers: a }: MatchInput) {
  const ws: (DateWindow | null)[] = validWindows(windows);
  if (!ws.length) ws.push(null);
  const N = Math.max(1, golfers.length);
  const rounds = num(a, "rounds") ?? 3;
  const target = num(a, "target");
  const maxHours = num(a, "fly") ?? 6;
  const maxBetween = num(a, "between") ?? 60;
  const mustPlay = text(a, "mustPlay");
  const played = text(a, "played").split(",").map((s) => s.trim()).filter((s) => s.length > 3);
  const regions = list(a, "region"), prio = list(a, "prio"), ceil = list(a, "ceil")[0];
  const style = list(a, "style").map((s) => s.toLowerCase());
  const off = list(a, "off").map((o) => OFF_TAG[o]).filter(Boolean);
  const must = new Set(list(a, "must"));
  const want = wantedFun(a);
  const skipGuest = list(a, "guest")[0] === "Skip them";
  const budgets = golfers.filter((g) => g.maxBudget != null).length;

  let compared = 0;
  const byDest: Candidate[][] = [];
  for (const d of DESTINATIONS) {
    if (regions.length && !regions.some((r) => REGIONS[r]?.includes(d.state))) continue;
    const pool = d.courses.filter((c) => !played.some((p) => c.name.toLowerCase().includes(p)) && !(c.guest && skipGuest));
    const k = Math.min(rounds, pool.length);
    if (k < Math.min(rounds, 3)) continue;
    const legs = golfers.map((g) => travel(g.homeAirport, d.airport, d.airportMin));
    const longest = Math.max(0, ...legs.map((l) => l.hours));
    const styleFit = style.length ? style.filter((s) => d.tags.includes(s)).length / style.length : 0.6;
    const offFit = off.length ? off.filter((o) => d.tags.includes(o)).length / off.length : 0.5;
    const funHere = new Map(ws.map((w) => [w, funFor(d.slug, w?.start ?? "", w?.end ?? "", want)]));
    const found: Candidate[] = [];

    for (const ix of combos(pool.length, k)) {
      const courses = ix.map((i) => pool[i]);
      const lat = courses.reduce((s, c) => s + c.lat, 0) / k, lng = courses.reduce((s, c) => s + c.lng, 0) / k;
      const spread = Math.max(...courses.map((c) => miles(lat, lng, c.lat, c.lng))) * 2.1 + 5;
      const quality = courses.reduce((s, c) => s + (c.rank ? 1 - (c.rank - 1) / 200 : 0.22), 0) / k;
      const mustHits = mustPlay ? courses.filter((c) => c.name.toLowerCase().includes(mustPlay)).length : 0;

      for (const w of ws) {
        compared++;
        const nights = w ? nightsBetween(w.start, w.end) : Math.max(2, Math.min(5, rounds));
        const month = w ? +w.start.slice(5, 7) : 0;
        const [from, to] = d.season;
        const inSeason = !w || (from <= to ? month >= from && month <= to : month >= from || month <= to);
        const base = baseCost(d, courses, rounds, nights, inSeason, a);
        const totals = legs.map((l) => base + l.cost);
        const avg = golfers.length ? totals.reduce((s, x) => s + x, 0) / N : base + travel(null, d.airport, 0).cost;
        const canMake = w ? golfers.filter((g) => g.canMake[w.id] !== false).length : golfers.length;
        const missing = !!w && golfers.some((g) => must.has(g.name) && g.canMake[w.id] === false);
        const fits = golfers.filter((g, i) => g.maxBudget != null && totals[i] <= g.maxBudget).length;
        const slack = ceil === "Hard ceiling" ? 0.15 : ceil === "Money is not the issue" ? 1.5 : 0.45;
        const targetFit = target ? Math.max(0, 1 - Math.max(0, avg - target) / (target * slack)) : Math.max(0, 1 - avg / 3500);

        const score =
          24 * (budgets ? fits / budgets : targetFit) + 20 * (canMake / N) + 14 * targetFit
          + (prio.includes("Best value") ? 16 * Math.max(0, 1 - avg / 2600) : 0)
          + quality * (prio.includes("Great courses") ? 26 : 15)
          + (inSeason ? 14 : -32) + 8 * styleFit + 6 * offFit
          - Math.max(0, longest - maxHours) * 9
          - Math.max(0, spread - maxBetween) * 0.5
          - (missing ? 500 : 0) + (mustHits ? 28 + 14 * mustHits : 0)
          + Math.min(12, 4 * new Set(funHere.get(w)!.filter((x) => x.wanted).map((x) => x.kind)).size)
          - d.airportMin / (prio.includes("Easy logistics") ? 9 : 30);
        found.push({ d, courses, w, nights, base, avg, legs, canMake, quality, longest, guest: courses.some((c) => c.guest), inSeason, score });
      }
    }
    found.sort((x, y) => y.score - x.score);
    if (found.length) byDest.push(found);
  }
  byDest.sort((x, y) => y[0].score - x[0].score);
  return { byDest, compared, rounds };
}

export function budgetFit(golfers: EngineGolfer[], total: (g: EngineGolfer) => number) {
  const set = golfers.filter((g) => g.maxBudget != null);
  if (set.length < MIN_BUDGETS) return null;
  return { fits: set.filter((g) => total(g) <= g.maxBudget!).length, of: set.length };
}

/**
 * The real, priced trips AI is allowed to choose from: every destination that
 * passes the hard filters. Each gets the line-up that fits best plus the one
 * with the best golf, so a once-in-a-lifetime course isn't cut on price before
 * AI has read why it might matter.
 */
export function shortlist(input: MatchInput): Candidate[][] {
  const { byDest } = search(input);
  const floor = (byDest[0]?.[0].score ?? 0) - 400; // drops dates a must-have guy can't make
  return byDest.filter((found) => found[0].score > floor).map((found) => {
    const best = found.filter((c) => c.score > floor).reduce((a, b) => (b.quality > a.quality + 1e-9 ? b : a));
    return key(best.courses) === key(found[0].courses) ? [found[0]] : [found[0], best];
  });
}

function toPick(c: Candidate, label: string, golfers: EngineGolfer[], variants: number, ai: SavedPick | null, want: FunKind[]): TripPick {
  return {
    label, ai: ai && { why: ai.why, headsUp: ai.headsUp },
    destSlug: c.d.slug, destName: c.d.name, area: c.d.area, stay: c.d.stay,
    destAirport: c.d.airport, airportMin: c.d.airportMin,
    windowId: c.w?.id ?? null, start: c.w?.start ?? "", end: c.w?.end ?? "", nights: c.nights,
    // Save the best-ranked course for last.
    courses: [...c.courses].sort((x, y) => (y.rank ?? 999) - (x.rank ?? 999)),
    baseCost: Math.round(c.base), avgCost: Math.round(c.avg),
    legs: golfers.map((g, i) => ({ golferId: g.id, ...c.legs[i], total: Math.round(c.base + c.legs[i].cost) })),
    canMakeIt: c.canMake,
    budgetFit: candidateFit(c, golfers),
    fun: funFor(c.d.slug, c.w?.start ?? "", c.w?.end ?? "", want).slice(0, 3).map((x) => ({ kind: x.kind, text: x.text, wanted: x.wanted, checkDates: needsSchedule(x) })),
    longestHours: Math.round(c.longest * 10) / 10, needsResortStay: c.guest, inSeason: c.inSeason, variants,
  };
}

/** A count, or null when too few have answered to keep budgets private. */
export const candidateFit = (c: Candidate, golfers: EngineGolfer[]) =>
  budgetFit(golfers, (g) => c.base + c.legs[golfers.indexOf(g)].cost);

const sameTrip = (c: Candidate, p: SavedPick) =>
  c.d.slug === p.destSlug && (c.w?.id ?? null) === p.windowId && key(c.courses) === [...p.courseIds].sort().join();

/**
 * Three trips in different parts of the map. Starts from AI's choices when we
 * have them. Any slot it didn't fill comes from the formula: best overall,
 * best golf, cheapest. `spot[i]` moves slot i to another destination,
 * `swap[i]` cycles courses.
 */
export function matchTrips(input: MatchInput, spot: number[] = [0, 0, 0], swap: number[] = [0, 0, 0], saved: SavedPick[] = []) {
  const { byDest, compared } = search(input);
  const used: Candidate[][] = [];
  const clear = (gap: number) => (b: Candidate[]) => !used.some((u) => milesBetween(u[0].d, b[0].d) < gap);
  const top = byDest[0]?.[0].score ?? 0;

  type Slot = { label: string; found?: Candidate[]; first?: Candidate; ai: SavedPick | null };
  const slots: Slot[] = [];
  for (const p of saved.slice(0, 3)) {
    const found = byDest.find((b) => b[0].d.slug === p.destSlug);
    const first = found?.find((c) => sameTrip(c, p));
    if (!found || !first || used.includes(found)) continue;
    used.push(found);
    slots.push({ label: p.label, found, first, ai: p });
  }
  const formula: [string, (c: Candidate) => number][] = [
    ["Best fit for this crew", (c) => c.score],
    ["Best golf somewhere else", (c) => (c.inSeason && c.score > top - 42 ? c.quality * 100 + c.score * 0.2 : -99 + c.score / 1000)],
    ["Easiest on the wallet", (c) => (c.score > top - 30 ? -c.avg : -99999 + c.score)],
  ];
  for (const [label, rate] of formula.slice(slots.length)) {
    const pool = MIN_MILES_APART.map((gap) => byDest.filter(clear(gap))).find((p) => p.length) ?? [];
    const found = pool.sort((x, y) => rate(y[0]) - rate(x[0]))[0];
    if (found) used.push(found);
    slots.push({ label, found, ai: null });
  }
  // Every spot not already on screen, best first. Each slot steps through
  // its own third of the list so two slots never land on the same place.
  const rest = byDest.filter(clear(MIN_MILES_APART[0]));
  const picks = slots.flatMap(({ label, found, first, ai }, i) => {
    if (!found) return [];
    let src = found, name = label, lead = first;
    const step = spot[i] ?? 0;
    if (step > 0) {
      const mine = rest.filter((_, j) => j % 3 === i);
      const at = step % (mine.length + 1);
      if (at > 0) { src = mine[at - 1]; name = "Another good one"; lead = undefined; }
    }
    const seen = new Set<string>();
    const uniq = (lead ? [lead, ...src] : src).filter((c) => { const k = key(c.courses); return seen.has(k) ? false : !!seen.add(k); });
    const c = uniq[(swap[i] ?? 0) % uniq.length];
    // Once he swaps something, AI's reasoning no longer describes the trip.
    return [toPick(c, name, input.golfers, uniq.length, lead && c === lead ? ai : null, wantedFun(input.answers))];
  });
  const want = text(input.answers, "mustPlay");
  return {
    picks, compared, destinations: byDest.length,
    /** True when the captain named a must-play course we don't have yet. */
    mustPlayMissing: !!want && !DESTINATIONS.some((d) => d.courses.some((c) => c.name.toLowerCase().includes(want))),
  };
}
