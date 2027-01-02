import { AIRPORTS } from "./airports";
import { DESTINATIONS } from "./allDestinations";
import { easierThan, isMarquee, playsTough, wantsEasier } from "./difficulty";
import { bedNights, groupOvernight } from "./flights";
import { near25, usd } from "./format";
import { funFor, wantedFun, type FunKind } from "./fun";
import { place } from "./places";
import { miles, travel } from "./travel";
import type { AiNote, Answers, CostLine, DateWindow, Destination, EngineGolfer, SavedPick, SavedPicks, TravelLeg, TripCourse, TripPick } from "./types";
import { TRIPS } from "./types";
import { WORLD_AIRPORTS } from "./worldAirports";

/** Fewer private budgets than this and a count could give someone away. */
export const MIN_BUDGETS = 3;
/** Keep options in different parts of the map. Relax only if that leaves gaps. */
const MIN_MILES_APART = [90, 40, 12];
export const milesBetween = (a: Destination, b: Destination) =>
  miles(a.courses[0].lat, a.courses[0].lng, b.courses[0].lat, b.courses[0].lng);

/** Some states are in two. Single states come first, so a course page points at the closest match. */
const REGIONS: Record<string, string[]> = {
  California: ["CA", "CA-S"], Arizona: ["AZ"], Texas: ["TX"], Florida: ["FL"], Hawaii: ["HI"],
  Northwest: ["OR", "WA", "ID"], "Mountain West": ["CO", "UT", "ID", "NV", "MT", "WY"], Southwest: ["AZ", "NV", "NM", "CA-S", "TX", "OK", "UT"],
  Midwest: ["IL", "WI", "MI", "MO", "NE", "IN", "MN", "KS", "OH", "IA"], Southeast: ["NC", "SC", "GA", "AL", "MS", "KY", "WV", "VA", "TN", "AR"],
  Northeast: ["NY", "MA", "VT", "CT", "ME", "MD", "NJ", "PA", "NH", "RI"],
};
const MED = ["Italy", "Greece", "Turkey", "Cyprus", "Bulgaria"];
const CARIBBEAN = ["DO", "PR", "JM", "BB", "BM", "BS", "CW", "AW", "TC", "AG"];
/** PA is Pennsylvania at home and Panama abroad, so trips abroad have their own list. */
const ABROAD: Record<string, (d: Destination) => boolean> = {
  Caribbean: (d) => CARIBBEAN.includes(d.state), "Mexico and Central America": (d) => ["MX", "CR", "PA"].includes(d.state), Canada: (d) => d.state === "CAN",
  Scotland: (d) => d.state === "SCT", Ireland: (d) => d.state === "IRL", "England and Wales": (d) => d.state === "ENG" || d.state === "WAL", Spain: (d) => d.state === "ES", Portugal: (d) => d.state === "PT",
  France: (d) => d.abroad?.country === "France", Morocco: (d) => d.abroad?.country === "Morocco", "Italy, Greece and Turkey": (d) => MED.includes(d.abroad?.country ?? ""),
  "Northern Europe": (d) => d.state === "EU" && !["France", "Morocco", ...MED].includes(d.abroad!.country),
};
const inRegion = (r: string, d: Destination) => (d.abroad ? !!ABROAD[r]?.(d) : !!REGIONS[r]?.includes(d.state));

/** The setup answer that covers a place. */
export const regionOf = (d: Destination) => Object.keys(d.abroad ? ABROAD : REGIONS).find((r) => inRegion(r, d)) ?? null;

const zoneOf = (d: Destination) => (!d.abroad ? "US" : d.state === "CAN" ? "CAN" : ["SCT", "IRL", "ENG", "WAL"].includes(d.state) ? "UKI" : ["ES", "PT", "EU"].includes(d.state) ? "EU" : "LATAM");
const EUROPE = new Set("AL AD AT BE BA BG HR CY CZ DK EE FI FR DE GR HU IS IT LV LT LU MT MC ME NL MK NO PL PT RO RS SK SI ES SE CH UA TR MA".split(" "));
const LATIN = new Set("MX CR PA GT HN NI SV BZ CO VE EC PE DO JM BB BS TT KY CW AW PR CU HT".split(" "));
/** Where "close to home" is when nobody picked a place. A Dublin crew shouldn't get Myrtle Beach. */
const NEAR: Record<string, string[]> = { US: ["US"], CAN: ["CAN", "US"], LATAM: ["LATAM", "US"], UKI: ["UKI", "EU"], EU: ["EU", "UKI"] };
const homeZone = (c: string) => (c === "US" ? "US" : c === "CA" ? "CAN" : ["GB", "IE", "IM", "JE", "GG"].includes(c) ? "UKI" : EUROPE.has(c) ? "EU" : LATIN.has(c) ? "LATAM" : "ANY");
/** Null means the whole world is fair game. */
function closeToHome(golfers: { homeAirport: string | null }[], a: Answers): Set<string> | null {
  const homes = golfers.map((g) => place(g.homeAirport)?.country).filter((c): c is string => !!c).map(homeZone);
  const zones = homes.length ? homes : [typeof a.zone === "string" ? a.zone : "US"];
  return zones.some((z) => !NEAR[z]) ? null : new Set(zones.flatMap((z) => NEAR[z]));
}
const OFF_TAG: Record<string, string> = {
  "Great restaurants": "food", "Nights out": "nightlife", Casino: "casino", Beach: "beach",
  "Breweries and distilleries": "breweries", Spa: "resort", "Quiet nights": "remote", "Hikes and outdoors": "outdoors",
};
const STAY_RATE: Record<string, number> = { "Cheapest that works": 0.75, "Resort on the course": 1.35 };
/** A bed per person per night, by how pricey the area is (1 to 4). Ballparks. */
const NIGHTLY = [0, 70, 95, 160, 250];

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

/** Food and drinks per person per day, before the area's prices. My ballparks, not a quote. */
const EAT = { in: 50, mix: 75, out: 100 }, NIGHT_OUT = 35, DINNER = 75, CHEF = 100;
const AREA = [1, 0.85, 1, 1.15, 1.3];

/** Big areas can have 30 courses. Work with the best, plus the cheapest, plus anything they asked for. */
function lineUp(all: TripCourse[], mustPlay: string) {
  if (all.length <= 12) return all;
  const best = [...all].sort((x, y) => (y.stars ?? 0) - (x.stars ?? 0) || +!!x.rough - +!!y.rough).slice(0, 8);
  const cheap = [...all].filter((c) => (c.stars ?? 0) >= 2).sort((x, y) => x.fee - y.fee);
  const asked = mustPlay ? all.filter((c) => c.name.toLowerCase().includes(mustPlay)).slice(0, 4) : [];
  return [...new Set([...asked, ...best, ...cheap])].slice(0, 12);
}

/** Everything per person except getting there, one number per line on the card. */
function price(d: Destination, courses: TripCourse[], rounds: number, nights: number, inSeason: boolean, a: Answers) {
  let fees = courses.reduce((s, c) => s + c.fee, 0);
  if (courses.length < rounds) fees *= rounds / courses.length;
  const stays = list(a, "stay").map((x) => STAY_RATE[x] ?? 1);
  const stay = stays.length ? stays.reduce((x, y) => x + y, 0) / stays.length : 1;
  const nightly = (NIGHTLY[d.lodging] ?? 160)
    * stay
    * (list(a, "share")[0] === "Own room" ? 1.4 : 1)
    + (courses.some((c) => c.guest) ? 70 : 0);
  const fun = list(a, "fun"), dine = fun.includes("Great restaurants"), home = fun.includes("Quiet nights") || fun.includes("Private chef");
  const day = (dine === home ? EAT.mix : dine ? EAT.out : EAT.in) * (AREA[d.lodging] ?? 1);
  const golf = near25(fees * (inSeason ? 1 : 0.75)), bed = near25(nights * nightly);
  const food = near25(day * (nights + 1) + (fun.includes("Nights out") ? NIGHT_OUT * nights : 0) + (fun.includes("Group dinner") ? DINNER : 0) + (fun.includes("Private chef") ? CHEF : 0));
  const around = near25((shuttles(d, courses, a) ? 10 : d.abroad ? 45 : 20) * nights);
  return { golf, stay: bed, food, around, total: golf + bed + food + around };
}

/** Everything on resort property, so nobody needs a car. Only true when the courses sit right together and it's a resort. */
const shuttles = (d: Destination, courses: TripCourse[], a: Answers) => list(a, "car").includes("Resort shuttles") && d.tags.includes("resort") && courses.length > 0
  && Math.max(...courses.map((c) => miles(courses[0].lat, courses[0].lng, c.lat, c.lng))) < 4;

const near5 = (n: number) => Math.round(n / 5) * 5;
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
/** The same numbers with a plain reason for each. */
function costLines(c: Candidate, rounds: number, a: Answers): CostLine[] {
  const p = price(c.d, c.courses, rounds, c.nights, c.inSeason, a), guesses = c.courses.filter((x) => x.rough).length;
  const fun = list(a, "fun"), dine = fun.includes("Great restaurants"), home = fun.includes("Quiet nights") || fun.includes("Private chef");
  const plus = [fun.includes("Nights out") && "nights out", fun.includes("Group dinner") && "one big group dinner", fun.includes("Private chef") && "a private chef"].filter((x): x is string => !!x);
  const share = list(a, "share")[0];
  return [
    { kind: "golf", amount: p.golf, detail: `${many(rounds, "round")}${c.inSeason ? "" : ", off-season rates"}${guesses ? `, ${guesses === c.courses.length ? "all rough prices" : many(guesses, "rough price")}` : ""}` },
    { kind: "stay", amount: p.stay, detail: `${many(c.nights, "night")}, about ${usd(near5(p.stay / c.nights))} a night each${share === "Own room" ? " for your own room" : ""}` },
    { kind: "food", amount: p.food, detail: `${many(c.nights + 1, "day")}${dine === home ? ", some meals out and some in" : dine ? ", mostly eating out" : ", mostly eating in"}${plus.length ? `, plus ${said(plus)}` : ""}` },
    { kind: "around", amount: p.around, detail: shuttles(c.d, c.courses, a) ? "The courses are together, so resort shuttles should cover it" : c.d.abroad ? "Van or rides once you're there" : "Gas and rides once you're there" },
  ];
}

const seasonal = (d: Destination, w: DateWindow | null) => {
  const month = w ? +w.start.slice(5, 7) : 0, [from, to] = d.season;
  return !w || (from <= to ? month >= from && month <= to : month >= from || month <= to);
};

/** The same trip on other dates: nights, season and price all move with them. */
export function onDates(destSlug: string, courses: TripCourse[], w: DateWindow, { golfers, answers: a }: Pick<MatchInput, "golfers" | "answers">) {
  const d = DESTINATIONS.find((x) => x.slug === destSlug);
  if (!d) return null;
  const rounds = num(a, "rounds") ?? 3, nights = bedNights(w.start, w.end, groupOvernight(golfers.map((g) => g.homeAirport), d.airport, a.zone)), inSeason = seasonal(d, w), base = price(d, courses, rounds, nights, inSeason, a).total;
  const legs = golfers.map((g) => travel(g.homeAirport, d.airport, d.airportMin));
  const avg = golfers.length ? legs.reduce((s, l) => s + base + l.cost, 0) / golfers.length : base + travel(null, d.airport, 0).cost;
  const costs = costLines({ d, courses, w, nights, base, avg, legs, canMake: 0, quality: 0, longest: 0, guest: courses.some((c) => c.guest), inSeason, score: 0 }, rounds, a);
  return { baseCost: Math.round(base), avgCost: Math.round(avg), costs };
}

const VIEWS = ["ocean", "mountain", "links", "desert"];
/** Courses people rave about that aren't on every top 100 list and don't cost a fortune. */
const gems = (cs: TripCourse[]) => cs.filter((c) => !c.rank && (c.stars ?? 0) >= 3 && c.fee <= 175).length / cs.length;
const needsChange = (code: string) => !!(WORLD_AIRPORTS[code]?.[2] ?? AIRPORTS[code]?.[2]);

/** How much is still on the table as the captain taps. Same hard filters as the real search, without the pricing. */
export function inPlay({ golfers, answers: a }: Pick<MatchInput, "answers"> & { golfers: { homeAirport: string | null }[] }) {
  const regions = list(a, "where"), anywhere = regions.includes("Anywhere"), near = closeToHome(golfers, a), fly = num(a, "fly"), skip = list(a, "guest")[0] === "Skip them";
  const style = list(a, "style").filter((s) => s !== "Open to anything").map((s) => s.toLowerCase());
  const left = DESTINATIONS.filter((d) => (anywhere || (regions.length ? regions.some((r) => inRegion(r, d)) : !near || near.has(zoneOf(d))))
    && (!style.length || style.some((s) => d.tags.includes(s)))
    && (!fly || golfers.every((g) => travel(g.homeAirport, d.airport, d.airportMin).hours <= fly)));
  return { places: left.length, courses: left.reduce((n, d) => n + d.courses.filter((c) => !(c.guest && skip)).length, 0) };
}

/** The closest areas to a pick that's too small to fill a vote, like Morocco. Anywhere we'd call the same part of the trip. */
function neighbors(regions: string[], rounds: number): Destination[] {
  const inside = DESTINATIONS.filter((d) => d.courses.length >= Math.min(rounds, 3) && regions.some((r) => inRegion(r, d)));
  if (!regions.length || regions.includes("Anywhere") || !inside.length || inside.length >= TRIPS) return [];
  return DESTINATIONS.filter((d) => !inside.includes(d) && d.courses.length >= Math.min(rounds, 3) && zoneOf(d) === zoneOf(inside[0]))
    .map((d) => ({ d, m: Math.min(...inside.map((x) => milesBetween(x, d))) })).sort((a, b) => a.m - b.m).slice(0, TRIPS - inside.length + 1).map((x) => x.d);
}

function search({ golfers, windows, answers: a }: MatchInput) {
  const ws: (DateWindow | null)[] = validWindows(windows);
  if (!ws.length) ws.push(null);
  const N = Math.max(1, golfers.length);
  const rounds = num(a, "rounds") ?? 3;
  const target = num(a, "target");
  const maxBetween = num(a, "between") ?? 60;
  const mustPlay = text(a, "mustPlay");
  const played = text(a, "played").split(",").map((s) => s.trim()).filter((s) => s.length > 3);
  const regions = list(a, "where"), anywhere = regions.includes("Anywhere"), near = closeToHome(golfers, a), prio = list(a, "prio");
  const style = list(a, "style").filter((s) => s !== "Open to anything").map((s) => s.toLowerCase());
  const noChange = list(a, "no").includes("No connecting flights");
  const off = list(a, "fun").map((o) => OFF_TAG[o]).filter(Boolean);
  const must = new Set(list(a, "must"));
  const want = wantedFun(a);
  const skipGuest = list(a, "guest")[0] === "Skip them";
  const budgets = golfers.filter((g) => g.maxBudget != null).length;

  let compared = 0;
  const byDest: Candidate[][] = [];
  const extra = new Set(neighbors(regions, rounds));
  for (const d of DESTINATIONS) {
    const named = !!mustPlay && d.courses.some((c) => c.name.toLowerCase().includes(mustPlay));
    if (!anywhere && (regions.length ? !regions.some((r) => inRegion(r, d)) && !extra.has(d) : near && !near.has(zoneOf(d)) && !named)) continue;
    const pool = lineUp(d.courses.filter((c) => !played.some((p) => c.name.toLowerCase().includes(p)) && !(c.guest && skipGuest)), mustPlay);
    const k = Math.min(rounds, pool.length);
    if (k < Math.min(rounds, 3)) continue;
    const legs = golfers.map((g) => travel(g.homeAirport, d.airport, d.airportMin));
    const longest = Math.max(0, ...legs.map((l) => l.hours));
    const maxHours = num(a, "fly") ?? (anywhere ? 16 : d.abroad ? 11 : 6);
    const styleFit = style.length ? style.filter((s) => d.tags.includes(s)).length / style.length : 0.6;
    const offFit = off.length ? off.filter((o) => d.tags.includes(o)).length / off.length : 0.5;
    // A game that's likely to happen counts for more than one that might not.
    const funHere = new Map(ws.map((w) => {
      const best = new Map<string, number>();
      for (const x of funFor(d.slug, w?.start ?? "", w?.end ?? "", want)) if (x.wanted) best.set(x.kind, Math.max(best.get(x.kind) ?? 0, ((x.odds ?? 100) / 100) * (x.shaky ? 0.5 : 1)));
      return [w, Math.min(12, 4 * [...best.values()].reduce((s, n) => s + n, 0))];
    }));
    const overnight = groupOvernight(golfers.map((g) => g.homeAirport), d.airport, a.zone);
    const found: Candidate[] = [], wantShuttle = list(a, "car").includes("Resort shuttles");
    const lively = funFor(d.slug, ws[0]?.start ?? "", ws[0]?.end ?? "", []).length + ["nightlife", "food", "casino", "breweries"].filter((t) => d.tags.includes(t)).length;

    for (const ix of combos(pool.length, k)) {
      const courses = ix.map((i) => pool[i]);
      const lat = courses.reduce((s, c) => s + c.lat, 0) / k, lng = courses.reduce((s, c) => s + c.lng, 0) / k;
      const spread = Math.max(...courses.map((c) => miles(lat, lng, c.lat, c.lng))) * 2.1 + 5;
      const quality = courses.reduce((s, c) => s + (c.rank ? 1 - (c.rank - 1) / 200 : c.stars ? c.stars * 0.2 - 0.1 : 0.22), 0) / k;
      const mustHits = mustPlay ? courses.filter((c) => c.name.toLowerCase().includes(mustPlay)).length : 0;

      for (const w of ws) {
        compared++;
        const nights = w ? bedNights(w.start, w.end, overnight) : Math.max(2, Math.min(5, rounds));
        const inSeason = seasonal(d, w);
        const base = price(d, courses, rounds, nights, inSeason, a).total;
        const totals = legs.map((l) => base + l.cost);
        const avg = golfers.length ? totals.reduce((s, x) => s + x, 0) / N : base + travel(null, d.airport, 0).cost;
        const canMake = w ? golfers.filter((g) => g.canMake[w.id] !== false).length : golfers.length;
        const missing = !!w && golfers.some((g) => must.has(g.name) && g.canMake[w.id] === false);
        const fits = golfers.filter((g, i) => g.maxBudget != null && totals[i] <= g.maxBudget).length;
        const slack = 0.3;
        const targetFit = target ? Math.max(0, 1 - Math.max(0, avg - target) / (target * slack)) : Math.max(0, 1 - avg / 3900);

        const score =
          24 * (budgets ? fits / budgets : targetFit) + 20 * (canMake / N) + 14 * targetFit
          + (prio.includes("Best value") ? 16 * Math.max(0, 1 - avg / 3000) : 0)
          + quality * (prio.includes("Bucket list courses") ? 26 : 15)
          + (prio.includes("Hidden gems") ? 14 * gems(courses) : 0)
          + (prio.includes("Big views") ? 4 * Math.min(2, VIEWS.filter((v) => d.tags.includes(v)).length) : 0)
          + (prio.includes("Fun off the course") ? 2.5 * Math.min(4, lively) : 0)
          - (noChange && legs.some((l) => l.how === "fly") && needsChange(d.airport) ? 10 : 0)
          + (wantShuttle && shuttles(d, courses, a) ? 8 : 0)
          + (inSeason ? 14 : -32) + 8 * styleFit + 6 * offFit
          - Math.max(0, longest - maxHours) * 9
          - Math.max(0, spread - maxBetween) * 0.5
          - (missing ? 500 : 0) + (mustHits ? 28 + 14 * mustHits : 0)
          + funHere.get(w)!
          - (extra.has(d) ? 40 : 0) // what they asked for goes first
          - 4 * (courses.filter((c) => c.rough).length / k) // a price we know beats a guess, all else equal
          - d.airportMin / (prio.includes("Short drives") ? 9 : 30) - (prio.includes("Short drives") ? spread * 0.12 : 0);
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

const said = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const ASKED: Record<string, FunKind> = { NFL: "nfl", "College football": "cfb", NBA: "nba", "College hoops": "hoops", MLB: "mlb", NHL: "nhl" };

const COUNTRY: Record<string, string> = { Scotland: "GB", England: "GB", Wales: "GB", "Northern Ireland": "GB", Ireland: "IE", Spain: "ES", Portugal: "PT", France: "FR", Italy: "IT", Germany: "DE", Netherlands: "NL", Sweden: "SE", Canada: "CA", Mexico: "MX" };
/** Passports, permits and storm season. The notes we keep are written for Americans, so anyone else gets told to check. */
export function knowBefore(d: Destination, start: string | undefined, golfers: { homeAirport: string | null }[]) {
  const homes = [...new Set(golfers.map((g) => place(g.homeAirport)?.country).filter((c): c is string => !!c))];
  const all = homes.length ? homes : ["US"], there = d.abroad ? COUNTRY[d.abroad.country] : "US";
  if (all.every((c) => c === there)) return null;
  const month = start ? +start.slice(5, 7) : 0;
  if (all.some((c) => c !== "US")) {
    const rest = (d.abroad?.know ?? "").split(/(?<=\.) /).filter((s) => s && !/passport|State Department/.test(s)).join(" ");
    return ["Check what passport or visa each of you needs.", rest, d.abroad?.storms && month >= 6 && month <= 11 && "It's also hurricane season then."].filter(Boolean).join(" ");
  }
  return d.abroad!.know + (d.abroad!.storms && month >= 6 && month <= 11 ? " It's also hurricane season then." : "");
}

/** "Tralee Golf Club" reads better as "Tralee" in a sentence. Anything in brackets stays, since it can be a different course. */
const short = (name: string) => name.replace(/^([^,(]+), ([^,]+)$/, "$1 ($2)").replace(/ (Golf (Club|Links|Course|Resort)|Country Club|GC)(?= \(|$)/, "");
/** The one or two courses people would book this trip for. */
const headliners = (courses: TripCourse[]) => {
  const top = Math.max(...courses.map((x) => x.stars ?? 0)), best = courses.filter((x) => x.stars === top).map((x) => short(x.name));
  if (top < 4 || !best.length) return null;
  if (best.length === courses.length && best.length > 2) return "There isn't a weak course in the bunch.";
  return best.length === 1 ? `${best[0]} is the one to circle.` : best.length <= 3 ? `${said(best)} are the ones to circle.` : null;
};
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
/** Why this trip and what to watch for, straight from the numbers. Used when AI hasn't written one. */
export function plainNote(c: Candidate, input: MatchInput): AiNote {
  const a = input.answers, target = num(a, "target");
  const fun = funFor(c.d.slug, c.w?.start ?? "", c.w?.end ?? "", wantedFun(a));
  const got = fun.filter((x) => x.wanted).slice(0, 2).map((x) => x.text), around = fun[0]?.text;
  const style = list(a, "style").filter((s) => c.d.tags.includes(s.toLowerCase()));
  const ranked = c.courses.filter((x) => x.rank).length;
  const month = c.w ? new Date(c.w.start + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }) : "";
  const why = [
    got.length && `You asked, it's here: ${got.join(", ")}.`,
    style.length && `This is the ${said(style.map((s) => s.toLowerCase()))} golf you're after.`,
    target && c.avg <= target && "It comes in within budget.",
    ranked && (ranked === c.courses.length && ranked > 1 ? "Every course here is nationally ranked." : `${COUNT[ranked] ?? ranked} of the courses ${ranked === 1 ? "is" : "are"} nationally ranked.`),
    headliners(c.courses),
    !got.length && around && `Off the course: ${around}.`,
    `Where to stay: ${c.d.stay.replace(/\.$/, "")}.`,
  ].filter((x): x is string => !!x).slice(0, 2).join(" ");

  const out = input.golfers.filter((g) => c.w && g.canMake[c.w.id] === false).map((g) => g.name);
  const missing = Object.keys(ASKED).filter((k) => list(a, "event").includes(k) && !fun.some((x) => x.kind === ASKED[k]));
  const limit = num(a, "fly") ?? (c.d.abroad ? 11 : 6);
  const rides = list(a, "walk").includes("Ride") || list(a, "no").includes("No walking-only courses") || /\b(cart|knee|hip|bad back|can't walk)/.test(text(a, "notes"));
  const first = [
    rides && c.d.tags.includes("walking") && "Some courses here are walking only, so check before you book.",
    out.length && `${said(out)} can't make these dates.`,
    c.w && !c.inSeason && `${month} isn't the best time of year here, so the weather could go either way.`,
    c.longest > limit && `It's about ${Math.round(c.longest)} hours of travel for the golfer coming farthest.`,
    c.guest && "You'd have to stay at the resort to play at least one of these.",
    fun.some((x) => x.wanted && x.shaky) && "Baseball is in a lockout, so those games might not happen.",
    missing.length && `No ${said(missing)} here on your dates.`,
  ].find((x): x is string => !!x) ?? null;
  // Passports and permits always get said, whatever else there is to watch for.
  const headsUp = [first, knowBefore(c.d, c.w?.start, input.golfers)].filter(Boolean).join(" ") || null;
  return { why, headsUp };
}

/** Same place, dates and courses. */
export const noteKey = (c: Candidate) => [c.d.slug, c.w?.id ?? "", key(c.courses)].join("|");

/**
 * Big courses stay in, however good the group is. This marks the ones that play
 * tough and finds the same trip with something easier in that one's place.
 */
export function toughOnes(c: Candidate, options: Candidate[], a: Answers) {
  const out = new Map<string, { easier: TripCourse | null; sure: boolean; at: number }>();
  if (!wantsEasier(a)) return out;
  const mine = new Set(c.courses.map((x) => x.id));
  for (const hard of c.courses.filter((x) => isMarquee(x) && playsTough(x))) {
    const far = (x: TripCourse) => miles(hard.lat, hard.lng, x.lat, x.lng);
    const subs = options.flatMap((o, at) => {
      const fresh = o.courses.filter((x) => !mine.has(x.id));
      return o.w?.id === c.w?.id && fresh.length === 1 && !o.courses.some((x) => x.id === hard.id) && far(fresh[0]) <= 30 ? [{ x: fresh[0], at }] : [];
    });
    // Easier shouldn't mean pricier, so those go last.
    const near = (xs: typeof subs) => xs.sort((p, q) => +(p.x.fee > hard.fee) - +(q.x.fee > hard.fee) || far(p.x) - far(q.x) || p.x.fee - q.x.fee)[0];
    const rated = near(subs.filter((s) => easierThan(s.x, hard)));
    // No numbers to go on, mostly abroad. Offer one that isn't a big name or a known monster, and don't claim it's easy.
    const other = rated ?? near(subs.filter((s) => !isMarquee(s.x) && !playsTough(s.x)));
    out.set(hard.id, { easier: other?.x ?? null, sure: !!rated, at: other?.at ?? -1 });
  }
  return out;
}

function toPick(c: Candidate, label: string, input: MatchInput, options: Candidate[], ai: AiNote | null): TripPick {
  const golfers = input.golfers, variants = options.length, tough = toughOnes(c, options, input.answers);
  return {
    label, ai: ai && { why: ai.why, headsUp: ai.headsUp }, plain: plainNote(c, input),
    destSlug: c.d.slug, destName: c.d.name, area: c.d.area, stay: c.d.stay,
    destAirport: c.d.airport, airportMin: c.d.airportMin,
    windowId: c.w?.id ?? null, start: c.w?.start ?? "", end: c.w?.end ?? "", nights: c.nights, overnight: groupOvernight(golfers.map((g) => g.homeAirport), c.d.airport, input.answers.zone),
    // Save the best-ranked course for last.
    courses: [...c.courses].sort((x, y) => (y.rank ?? 999) - (x.rank ?? 999) || (x.stars ?? 0) - (y.stars ?? 0))
      .map((x) => { const t = tough.get(x.id); return t ? { ...x, tough: { easier: t.easier && { id: t.easier.id, name: t.easier.name, fee: t.easier.fee, sure: t.sure } } } : x; }),
    easier: Object.fromEntries([...tough].filter(([, t]) => t.at >= 0).map(([id, t]) => [id, t.at])),
    baseCost: Math.round(c.base), avgCost: Math.round(c.avg), costs: costLines(c, num(input.answers, "rounds") ?? 3, input.answers),
    legs: golfers.map((g, i) => ({ golferId: g.id, ...c.legs[i], total: Math.round(c.base + c.legs[i].cost) })),
    canMakeIt: c.canMake,
    budgetFit: candidateFit(c, golfers),
    fun: funFor(c.d.slug, c.w?.start ?? "", c.w?.end ?? "", wantedFun(input.answers)).slice(0, 3),
    longestHours: Math.round(c.longest * 10) / 10, needsResortStay: c.guest, inSeason: c.inSeason, variants,
  };
}

/** A count, or null when too few have answered to keep budgets private. */
export const candidateFit = (c: Candidate, golfers: EngineGolfer[]) =>
  budgetFit(golfers, (g) => c.base + c.legs[golfers.indexOf(g)].cost);

const sameTrip = (c: Candidate, p: SavedPick) =>
  c.d.slug === p.destSlug && (c.w?.id ?? null) === p.windowId && key(c.courses) === [...p.courseIds].sort().join();

/**
 * Four trips in different parts of the map. Starts from AI's choices when we
 * have them. Any slot it didn't fill comes from the formula: best overall,
 * best golf, cheapest, then the one least like the rest. `spot[i]` moves slot i to another destination,
 * `swap[i]` cycles courses.
 */
export function matchTrips(input: MatchInput, spot: number[] = [], swap: number[] = [], ai: SavedPicks | null = null) {
  const saved = ai?.picks ?? [], notes = ai?.notes ?? {};
  const { byDest, compared } = search(input);
  const used: Candidate[][] = [];
  const clear = (gap: number) => (b: Candidate[]) => !used.some((u) => milesBetween(u[0].d, b[0].d) < gap);
  const top = byDest[0]?.[0].score ?? 0;
  // A little over budget is fine, and the card says by how much. Anything past that waits until nothing else fits.
  const cap = (num(input.answers, "target") ?? Infinity) * 1.1;

  type Slot = { label: string; found?: Candidate[]; first?: Candidate; ai: SavedPick | null };
  const slots: Slot[] = [];
  for (const p of saved.slice(0, TRIPS)) {
    const found = byDest.find((b) => b[0].d.slug === p.destSlug);
    const first = found?.find((c) => sameTrip(c, p));
    if (!found || !first || used.includes(found)) continue;
    used.push(found);
    slots.push({ label: p.label, found, first, ai: p });
  }
  const formula: [string, (c: Candidate) => number][] = [
    ["Best fit for this crew", (c) => c.score],
    ["Best golf", (c) => (c.inSeason && c.score > top - 42 ? c.quality * 100 + c.score * 0.2 : -99 + c.score / 1000)],
    ["Easiest on the wallet", (c) => (c.score > top - 30 ? -c.avg : -99999 + c.score)],
    // Something the other three aren't: links when they're parkland, mountains when they're beach.
    ["Something different", (c) => {
      const same = used.reduce((n, u) => n + u[0].d.tags.filter((t) => c.d.tags.includes(t)).length, 0) / Math.max(1, c.d.tags.length);
      return (c.score > top - 45 ? 0 : -999) + c.score - same * 14;
    }],
  ];
  // "Anywhere in the world" should feel like it. Two of the four have to come from parts of the world the others don't.
  const world = list(input.answers, "where").includes("Anywhere");
  for (const [label, rate] of formula.slice(slots.length)) {
    let pool = MIN_MILES_APART.map((gap) => byDest.filter(clear(gap))).find((p) => p.length) ?? [];
    // Nothing in budget? Then the least expensive ones, not just anything.
    const limit = Math.max(cap, 1.25 * Math.min(...pool.map((b) => b[0].avg)));
    pool = pool.filter((b) => b[0].avg <= limit);
    if (world && used.length && (label === "Best golf" || label === "Something different")) {
      const seen = new Set(used.map((u) => zoneOf(u[0].d))), fresh = pool.filter((b) => !seen.has(zoneOf(b[0].d)) && b[0].inSeason);
      if (fresh.length) pool = fresh;
    }
    const found = pool.sort((x, y) => rate(y[0]) - rate(x[0]))[0];
    if (found) used.push(found);
    slots.push({ label, found, ai: null });
  }
  // "We build around it" is a promise. If neither AI nor the formula kept the
  // course they have to play, the best trip with it takes the top spot.
  const want = text(input.answers, "mustPlay");
  const has = (c?: Candidate) => !!c && c.courses.some((x) => x.name.toLowerCase().includes(want));
  let addedMustPlay = false;
  if (want && !slots.some((s) => has(s.first ?? s.found?.[0]))) {
    const from = byDest.map((b) => ({ b, c: b.find(has) })).filter((x): x is { b: Candidate[]; c: Candidate } => !!x.c && x.c.score > top - 400).sort((x, y) => y.c.score - x.c.score)[0];
    if (from) {
      const at = slots.findIndex((s) => s.found === from.b);
      const [gone] = slots.splice(at >= 0 ? at : slots.length - 1, 1);
      if (gone?.found) used.splice(used.indexOf(gone.found), 1);
      slots.unshift({ label: "Your must-play", found: from.b, first: from.c, ai: null });
      used.push(from.b);
      addedMustPlay = true;
    }
  }
  // Every spot not already on screen, best first. Each slot steps through
  // its own share of the list so two slots never land on the same place.
  const rest = byDest.filter(clear(MIN_MILES_APART[0])).sort((x, y) => +(x[0].avg > cap) - +(y[0].avg > cap));
  /** What's on screen in each slot, for writing it up. */
  const chosen: (Candidate | null)[] = [];
  const picks = slots.flatMap(({ label, found, first, ai }, i) => {
    chosen[i] = null;
    if (!found) return [];
    let src = found, name = label, lead = first;
    const step = spot[i] ?? 0;
    if (step > 0) {
      const mine = rest.filter((_, j) => j % TRIPS === i);
      const at = step % (mine.length + 1);
      if (at > 0) { src = mine[at - 1]; name = "Another good one"; lead = undefined; }
    }
    const seen = new Set<string>();
    const uniq = (lead ? [lead, ...src] : src).filter((c) => { const k = key(c.courses); return seen.has(k) ? false : !!seen.add(k); });
    const c = uniq[(swap[i] ?? 0) % uniq.length];
    chosen[i] = c;
    // Once he swaps something, the first write-up no longer describes the trip.
    return [toPick(c, name, input, uniq, lead && c === lead ? ai : notes[noteKey(c)] ?? null)];
  });
  return {
    picks, chosen: chosen.filter((c): c is Candidate => !!c), compared, destinations: byDest.length,
    /** AI's summary was about other trips, so don't show it. */
    addedMustPlay,
    /** True when the captain named a must-play course we don't have yet. */
    /** Shown because what they picked only has a trip or two in it. */
    nearby: picks.filter((p) => neighbors(list(input.answers, "where"), num(input.answers, "rounds") ?? 3).some((d) => d.slug === p.destSlug)).map((p) => p.destName),
    mustPlayMissing: !!want && !DESTINATIONS.some((d) => d.courses.some((c) => c.name.toLowerCase().includes(want))),
  };
}
