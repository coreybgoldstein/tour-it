// What's actually booked, laid over the day by day. Works the same on the
// server and in the browser, and never stores anything.
import { sortPlan } from "./plan";
import { PARTS, type BookedThing, type Part, type PlanItem, type PlanView, type TravelLegView } from "./types";

/** "08:10" to "8:10 AM". */
export const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const mins = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
/** "8:10, 8:20 and 8:30 AM", with AM or PM only where it changes. */
export function clocks(times: string[]) {
  const all = [...times].sort().map((t) => { const [n, ap] = clock(t).split(" "); return { n, ap }; });
  const out = all.map((x, i) => (all[i + 1]?.ap === x.ap ? x.n : `${x.n} ${x.ap}`));
  return out.length < 3 ? out.join(" and ") : `${out.slice(0, -1).join(", ")} and ${out[out.length - 1]}`;
}
export const partOf = (t: string | undefined | null, otherwise: Part): Part => (!t ? otherwise : t < "11:30" ? "morning" : t < "14:00" ? "midday" : t < "17:00" ? "afternoon" : "evening");

const SMALL = /\b(the|golf|country|club|course|links|resort|inn|lodge|and|at|gc|cc)\b/g;
/** Same course, however the confirmation spells it. */
export const sameCourse = (a: string, b: string) => {
  const k = (s: string) => s.toLowerCase().replace(/&/g, " and ").replace(/\bno\.?\s*(?=\d)|#/g, "").replace(/[^a-z0-9 ]/g, "").replace(SMALL, " ").replace(/\s+/g, " ").trim();
  const x = k(a), y = k(b);
  return x && y ? x === y : a.trim().toLowerCase() === b.trim().toLowerCase();
};
export const mapLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/**
 * Real tee times take the place of the rounds we drafted, and check in, check
 * out and rides get their own line. Rounds nobody has booked yet stay as they were.
 */
export function withBooked(plan: PlanItem[], booked: BookedThing[], days: string[]): PlanItem[] {
  const items = plan.map((x) => ({ ...x }));
  const tees = booked.filter((b) => b.kind === "tee").sort((a, b) => (a.day + (a.times[0] ?? "")).localeCompare(b.day + (b.times[0] ?? "")));
  const open = new Set(items.filter((x) => x.kind === "golf")), left = new Set(tees), total = open.size;
  const pair = (fits: (b: BookedThing, x: PlanItem) => boolean) => {
    for (const b of [...left]) {
      const x = [...open].find((y) => fits(b, y));
      if (!x) continue;
      open.delete(x); left.delete(b);
      const moved = x.day !== b.day || !sameCourse(x.title, b.title), slot = partOf(b.times[0], x.part);
      // Moved onto another guess? They trade places, so nobody has two rounds at once.
      const under = [...open].find((y) => y.day === b.day && y.part === slot);
      if (under) Object.assign(under, { day: x.day, part: x.part });
      Object.assign(x, { title: b.title, day: b.day, part: slot, note: b.note ?? (moved ? "" : x.note), time: b.times[0], booked: { id: b.id, when: b.times.length ? clocks(b.times) : "" } });
    }
  };
  const part = (b: BookedThing) => partOf(b.times[0], "morning");
  pair((b, x) => x.day === b.day && sameCourse(x.title, b.title));
  pair((b, x) => sameCourse(x.title, b.title));
  pair((b, x) => x.day === b.day && x.part === part(b)); // booked something else in that slot
  if (tees.length >= total) pair(() => true); // every round is booked, so no guesses left over
  for (const b of left) items.push({ id: `b-${b.id}`, day: b.day, part: part(b), kind: "golf", title: b.title, note: b.note ?? "", time: b.times[0], booked: { id: b.id, when: b.times.length ? clocks(b.times) : "" } });

  for (const b of booked) {
    const line = (k: string, day: string, title: string, t: string | null | undefined, otherwise: Part, note = "") => items.push({ id: `b-${b.id}${k}`, day, part: partOf(t, otherwise), kind: "travel", title, note, time: t ?? undefined, booked: { id: b.id, when: t ? clock(t) : "" } });
    if (b.kind === "stay") { line("-in", b.day, `Check in at ${b.title}`, b.times[0], "afternoon", b.address ?? ""); if (b.endDay) line("-out", b.endDay, `Check out of ${b.title}`, b.endTime, "morning"); }
    if (b.kind === "ride") line("", b.day, b.title, b.times[0], "midday", [b.address, b.note].filter(Boolean).join(". "));
  }
  // Booked things go in time order inside their part of the day.
  const rank = new Map(sortPlan(items).map((x, i) => [x.id, i]));
  return items.filter((x) => days.includes(x.day)).sort((a, b) => a.day.localeCompare(b.day) || PARTS.indexOf(a.part) - PARTS.indexOf(b.part) || (a.time && b.time ? a.time.localeCompare(b.time) : 0) || rank.get(a.id)! - rank.get(b.id)!);
}

/** Europe and back: you fly out on day one and land on day two. */
export const landsNextDay = (p: PlanView | null) => !!p?.items.some((x) => x.day === p.days[0] && x.kind === "travel" && x.title === "Fly out overnight");

const WINDOW = 60; // minutes. Longer than this and nobody wants to wait.
/** People who can share a ride: same airport, same day, landing within an hour of the first one. Going home, leaving within an hour. */
export function rides(legs: TravelLegView[]) {
  const fly = legs.filter((l) => l.how === "fly" && l.time && l.airport).sort((a, b) => (a.airport! + a.day + a.time).localeCompare(b.airport! + b.day + b.time));
  const out: TravelLegView[][] = [];
  for (const l of fly) {
    const g = out[out.length - 1], first = g?.[0];
    if (first && first.airport === l.airport && first.day === l.day && mins(l.time!) - mins(first.time!) <= WINDOW) g.push(l);
    else out.push([l]);
  }
  return out.filter((g) => g.length > 1);
}
