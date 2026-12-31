// The captain's setup questions. Nothing here is required.
// AI reads every answer when it picks the three trips. `booking: true` marks
// the ones that only matter once a trip is booked, and the UI says so.

export type Question =
  | { kind: "crew" }
  | { kind: "windows" }
  | { kind: "chips"; key: string; label: string; options: string[] | "crew"; hint?: string; multi?: boolean; booking?: boolean }
  | { kind: "range"; key: string; label: string; min: number; max: number; step: number; start: number; unit: "usd" | "rounds" | "hours" | "minutes"; hint?: string; booking?: boolean }
  | { kind: "text"; key: string; label: string; hint?: string; placeholder?: string; max?: number; booking?: boolean }
  | { kind: "deadline"; label: string; hint?: string };

export type Step = { title: string; questions: Question[] };

export const STEPS: Step[] = [
  { title: "The crew", questions: [
    { kind: "crew" },
    { kind: "chips", key: "must", label: "Anyone the trip can't happen without?", options: "crew", multi: true, hint: "We steer clear of dates they can't make." },
    { kind: "chips", key: "type", label: "What kind of trip is it?", options: ["Buddies trip", "Annual trip", "Bachelor party", "Couples", "Family", "Work group", "Father and son"], multi: true },
    { kind: "text", key: "diet", label: "Food, health or access needs", hint: "Allergies, bad knees, someone who needs a cart. Only you see this, and we use it to pick your trips.", placeholder: "Example: Kev needs a cart" },
  ] },
  { title: "Dates", questions: [
    { kind: "windows" },
    { kind: "chips", key: "flex", label: "How firm are those dates?", options: ["Locked in", "A day either way", "Any weekend that month", "Wide open"] },
    { kind: "chips", key: "arr", label: "Arrival day", options: ["Play the day we land", "Land and settle in", "Guys arrive on different days"] },
  ] },
  { title: "Money", questions: [
    { kind: "range", key: "target", label: "Target per person, all in", min: 500, max: 5000, step: 50, start: 1500, unit: "usd", hint: "Everyone sets their own private max on the group link. You see how many a trip works for, never whose number is whose." },
    { kind: "chips", key: "ceil", label: "How hard is that number?", options: ["Hard ceiling", "Stretch for something special", "Money is not the issue"] },
    { kind: "chips", key: "pay", label: "How do you want to handle deposits?", options: ["Everyone pays their own", "I front it, they pay me back", "Split at booking"], booking: true },
  ] },
  { title: "Golf", questions: [
    { kind: "range", key: "rounds", label: "Rounds", min: 2, max: 5, step: 1, start: 3, unit: "rounds" },
    { kind: "chips", key: "prio", label: "What matters most?", options: ["Great courses", "Best value", "Easy logistics"] },
    { kind: "chips", key: "style", label: "What kind of golf?", options: ["Links", "Ocean", "Desert", "Mountain", "Parkland", "Walking"], multi: true, hint: "Leave blank if you're open." },
    { kind: "chips", key: "guest", label: "Courses that make you stay at the resort?", options: ["Fine if it's worth it", "Skip them"], hint: "Pinehurst No. 2 and Shadow Creek work this way." },
    { kind: "text", key: "mustPlay", label: "A course you have to play", hint: "We build around it.", placeholder: "Example: Tobacco Road" },
    { kind: "text", key: "played", label: "Courses you've already done", hint: "Separate with commas and we'll leave them out.", placeholder: "Example: Harbour Town, Caledonia" },
    { kind: "chips", key: "walk", label: "Walk or ride?", options: ["Walk", "Ride", "Mix", "Caddies please"] },
    { kind: "chips", key: "tee", label: "Tee times", options: ["First off", "Mid morning", "Afternoon", "36 in a day is fine"], multi: true },
  ] },
  { title: "Travel and stay", questions: [
    { kind: "range", key: "fly", label: "Longest trip in for anyone", min: 1, max: 12, step: 1, start: 5, unit: "hours" },
    { kind: "range", key: "between", label: "Longest drive between courses", min: 10, max: 120, step: 5, start: 45, unit: "minutes" },
    { kind: "chips", key: "region", label: "Any part of the country?", options: ["Southeast", "Florida", "Northeast", "Midwest", "Southwest", "West", "Hawaii"], multi: true, hint: "Leave blank for anywhere." },
    { kind: "chips", key: "stay", label: "Where do you want to sleep?", options: ["Split a house", "Hotel", "Resort on the course", "Cheapest that works"] },
    { kind: "chips", key: "share", label: "Room setup", options: ["Own room", "Two to a room", "Whatever"] },
    { kind: "chips", key: "car", label: "Getting around", options: ["Rental cars", "One big van", "Rideshare", "No driving"] },
  ] },
  { title: "Off the course", questions: [
    { kind: "chips", key: "off", label: "What else does the group want?", options: ["Food", "Nightlife", "Casino", "Beach", "Breweries", "Spa", "Early nights"], multi: true },
    { kind: "chips", key: "non", label: "Anyone coming who doesn't golf?", options: ["No", "One or two", "Half the group"] },
    { kind: "chips", key: "games", label: "Games and bets", options: ["Ryder Cup teams", "Skins", "Nassau", "Best ball", "Low stakes", "High stakes", "No betting"], multi: true },
  ] },
  { title: "Deciding", questions: [
    { kind: "deadline", label: "Vote by", hint: "The group sees this date. You decide when to close the vote." },
    { kind: "chips", key: "no", label: "Deal breakers", options: ["No red-eyes", "No connecting flights", "No sharing beds", "No walking-only courses", "No splitting the group"], multi: true, hint: "One of these can sink a trip later, so ask now." },
    { kind: "text", key: "notes", label: "Anything else we should know?", hint: "Write it like you'd text it. Only you see this, and we use it to pick your trips.", placeholder: "Example: It's my dad's 60th and he's never seen the Pacific", max: 600 },
  ] },
];

const TEXT_MAX = 300;

/** Keep only known questions with sane values. Used on every save. */
export function cleanAnswers(raw: unknown): Record<string, string | number | string[]> {
  const out: Record<string, string | number | string[]> = {};
  if (!raw || typeof raw !== "object") return out;
  const src = raw as Record<string, unknown>;
  for (const q of STEPS.flatMap((s) => s.questions)) {
    if (!("key" in q)) continue;
    const v = src[q.key];
    if (q.kind === "chips" && Array.isArray(v)) {
      const picked = [...new Set(v.filter((x): x is string => typeof x === "string"))]
        .filter((x) => (q.options === "crew" ? x.length <= 64 : q.options.includes(x)))
        .slice(0, q.multi ? 40 : 1);
      if (picked.length) out[q.key] = picked;
    } else if (q.kind === "range" && typeof v === "number" && Number.isFinite(v)) {
      out[q.key] = Math.min(q.max, Math.max(q.min, v));
    } else if (q.kind === "text" && typeof v === "string" && v.trim()) {
      out[q.key] = v.trim().slice(0, q.max ?? TEXT_MAX);
    }
  }
  return out;
}
