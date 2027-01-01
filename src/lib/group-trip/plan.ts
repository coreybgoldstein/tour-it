// The day by day we draft once a trip is locked in. The whole group sees it, so
// it only uses the trip itself and the captain's fun answers. Never the typed
// notes, health needs or budgets.
import { DESTINATIONS } from "./allDestinations";
import { addDays, nightsBetween } from "./format";
import { funFor, wantedFun, type FunItem } from "./fun";
import { ground } from "./logistics";
import { PARTS, type Answers, type Part, type PlanItem, type PlanKind, type TripCourse } from "./types";
import { WORLD_AIRPORTS } from "./worldAirports";

const weekday = (iso: string) => new Date(iso + "T12:00:00Z").getUTCDay();
const has = (a: Answers, k: string, v: string) => Array.isArray(a[k]) && (a[k] as string[]).includes(v);
/** Closed for golf on Sundays, when it turns into a park. */
const NO_SUNDAYS = new Set(["w:old-course"]);
const NOTE: Record<string, string> = { "w:old-course": "Tee times come from a ballot or a package, so this one isn't guaranteed." };
/** Things you do with half a day, not after dinner. */
const DAYTIME = new Set(["sight", "boat", "fish", "outdoors", "pga", "horses", "racing"]);

export function planDays(start: string, end: string) {
  if (!start || !end) return [];
  return Array.from({ length: Math.min(22, nightsBetween(start, end) + 1) }, (_, i) => addDays(start, i));
}
export const sortPlan = (items: PlanItem[]) => items.map((x, i) => ({ x, i }))
  .sort((a, b) => (a.x.day < b.x.day ? -1 : a.x.day > b.x.day ? 1 : PARTS.indexOf(a.x.part) - PARTS.indexOf(b.x.part) || a.i - b.i)).map(({ x }) => x);

export function draftPlan(o: { destSlug: string; startDate: string; endDate: string; courses: TripCourse[] }, answers: Answers): PlanItem[] {
  const days = planDays(o.startDate, o.endDate);
  if (days.length < 2 || !o.courses.length) return [];
  const d = DESTINATIONS.find((x) => x.slug === o.destSlug), town = d?.town, near = town ? `in ${town}` : "near where you're staying", far = d && WORLD_AIRPORTS[d.airport];
  const last = days.length - 1, overnight = !!far && far[1] > -30 && !["UKI", "EU", "ANY"].includes(String(answers.zone)); // flights to Europe land the next morning
  const land = overnight && last >= 2 ? 1 : 0;
  const items: PlanItem[] = [], n: Record<string, number> = {};
  // Ids only depend on the trip, so a thumbs up on our draft still fits after the captain starts editing.
  const add = (day: number, part: Part, kind: PlanKind, title: string, note = "") => {
    const k = `d${day}-${part}-${kind}`; n[k] = (n[k] ?? 0) + 1;
    items.push({ id: `${k}-${n[k]}`, day: days[day], part, kind, title, note });
  };

  // 1. Where the rounds go. Full days first, then landing day, then a second round in a day.
  const rounds = typeof answers.rounds === "number" ? answers.rounds : 3;
  const total = Math.max(o.courses.length, Math.min(rounds, 10));
  const full = Array.from({ length: Math.max(0, last - land - 1) }, (_, i) => land + 1 + i);
  const late = has(answers, "arr", "Land and settle in") ? [] : [land], twice = has(answers, "double", "Bring it on");
  type Slot = { day: number; part: Part };
  const am = full.map((day): Slot => ({ day, part: "morning" })), pm = full.map((day): Slot => ({ day, part: "afternoon" })), arrive = late.map((day): Slot => ({ day, part: "afternoon" }));
  const eager = has(answers, "arr", "Play the day we land") ? [...arrive, ...am] : [...am, ...arrive];
  const open = [...eager, ...(twice ? [...pm, { day: last, part: "morning" as Part }] : [{ day: last, part: "morning" as Part }, ...pm])];
  let slots: Slot[];
  if (total < am.length) { // Room for a day off, so take it in the middle.
    const off = am.length - total, from = Math.floor((am.length - off) / 2);
    slots = am.filter((_, i) => i < from || i >= from + off);
  } else slots = open.slice(0, total);
  slots.sort((a, b) => a.day - b.day || PARTS.indexOf(a.part) - PARTS.indexOf(b.part));

  // 2. Which course when. Warm up on one that's close by, and leave a day after the big one in case of weather.
  // Too many courses for the days? Keep the big ones.
  const byFee = [...o.courses].sort((a, b) => a.fee - b.fee).slice(-slots.length);
  const opener = ground(o.destSlug, byFee)?.first.c;
  if (opener) byFee.unshift(...byFee.splice(byFee.indexOf(opener), 1));
  const back = [...byFee].reverse(), order = slots.map((_, i) => (Math.floor(i / byFee.length) % 2 ? back : byFee)[i % byFee.length]);
  const seen = new Set<string>(), line = order.map((c) => { const again = seen.has(c.id); seen.add(c.id); return { c, again }; });
  if (byFee.length === line.length && line.length >= 3) line.splice(line.length - 2, 2, line[line.length - 1], line[line.length - 2]);
  slots.forEach((s, i) => {
    if (!NO_SUNDAYS.has(line[i].c.id) || weekday(days[s.day]) !== 0) return;
    const j = slots.findIndex((x, k) => k !== i && weekday(days[x.day]) !== 0 && !NO_SUNDAYS.has(line[k].c.id));
    if (j >= 0) [line[i], line[j]] = [line[j], line[i]];
  });

  // 3. Getting there and back.
  if (land) { add(0, "evening", "travel", "Fly out overnight", "Most flights across the Atlantic land the next morning."); add(1, "morning", "travel", "Land and check in", `Drop the bags${town ? ` in ${town}` : ""} and stay awake.`); }
  else add(0, "midday", "travel", "Everyone gets in", `Meet up ${near}.`);
  slots.forEach((s, i) => add(s.day, s.part, "golf", line[i].c.name, line[i].again ? "Second time around." : NOTE[line[i].c.id] ? NOTE[line[i].c.id] : s.day === land && land ? "Later tee time, since you just landed." : ""));
  add(last, slots.some((s) => s.day === last) ? "afternoon" : "morning", "travel", "Head home");

  // 4. Fun, one thing a day at most. Days off get the daytime things.
  const golfed = new Set(slots.map((s) => s.day)), pmBusy = new Set(slots.filter((s) => s.part === "afternoon").map((s) => s.day));
  const fun = funFor(o.destSlug, o.startDate, o.endDate, wantedFun(answers)).filter((x) => !x.odds || x.wanted);
  const used = new Set<number>(), free = full.filter((x) => !golfed.has(x));
  const put = (x: FunItem) => {
    const check = x.odds || x.checkDates ? "Check the schedule before you count on it." : "";
    if (/on a Sunday/.test(x.text)) {
      const sun = days.findIndex((iso, i) => i >= land && i < last && weekday(iso) === 0 && !used.has(i));
      if (sun < 0) return;
      used.add(sun); add(sun, pmBusy.has(sun) || !golfed.has(sun) ? "midday" : "afternoon", "fun", x.text.replace(/ on a Sunday/, ""), "It's usually closed for golf on Sundays, so anyone can walk it."); return;
    }
    const day = DAYTIME.has(x.kind) || x.kind === "drinks"
      ? [...free, ...full.filter((i) => !pmBusy.has(i))].find((i) => !used.has(i))
      : full.find((i) => !used.has(i) && i !== last - 1);
    if (day == null) return;
    used.add(day); add(day, DAYTIME.has(x.kind) || x.kind === "drinks" ? (golfed.has(day) ? "afternoon" : "midday") : "evening", "fun", x.text, check);
  };
  fun.filter((x) => /Sunday/.test(x.text)).forEach(put);
  fun.filter((x) => !/Sunday/.test(x.text)).slice(0, 4).forEach(put);
  for (const i of free) if (!used.has(i)) add(i, "midday", "free", "Day off", `Sleep in, wander ${town ?? "around"}, or squeeze in another round.`);

  // 5. Dinners that matter.
  add(land, "evening", "food", "Easy first dinner", `Somewhere close by${town ? ` in ${town}` : ""}.`);
  const extra = (label: string, title: string, kind: PlanKind, note = "") => {
    if (!has(answers, "fun", label)) return;
    const day = full.find((i) => i !== last - 1 && !items.some((x) => x.day === days[i] && x.part === "evening"));
    if (day != null) add(day, "evening", kind, title, note);
  };
  extra("Group dinner", "Big group dinner", "food", "Book this one early. Big tables go first."); extra("Private chef", "Private chef at the house", "food"); extra("Spa", "Spa time", "fun", "Worth booking ahead.");
  if (last - 1 > land) add(last - 1, "evening", "food", "Last night dinner", "Hand out the awards and settle the bets.");
  return sortPlan(items);
}
