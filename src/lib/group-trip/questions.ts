// The captain's setup, one screen at a time. Nothing here is required.
// AI reads every answer when it picks the three trips. `booking: true` marks
// the ones that only matter once a trip is booked, and the UI says so.
import type { Photo } from "./photos";
import { HERO } from "./photos";

export type Unit = "usd" | "hours" | "minutes";
export type Question =
  | { kind: "crew" }
  | { kind: "windows" }
  | { kind: "availability" }
  | { kind: "chips"; key: string; label: string; options: string[] | "crew"; hint?: string; multi?: boolean; booking?: boolean }
  /** Tap a number. */
  | { kind: "count"; key: string; label: string; min: number; max: number; hint?: string }
  /** All the way right means no limit. `stops` spaces the values out by hand. */
  | { kind: "range"; key: string; label: string; min: number; max: number; step: number; stops?: number[]; ticks: number[]; unit: Unit; hint?: string }
  | { kind: "text"; key: string; label: string; hint?: string; placeholder?: string; max?: number }
  | { kind: "deadline"; label: string; hint?: string };

export type Screen = Question[];
export type Step = { title: string; headline: string; photo: Photo; screens: Screen[] };

const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) }, (_, i) => from + i * by);
/** Fine steps where most trips land, bigger ones up top. */
const BUDGET = [...steps(500, 3000, 50), ...steps(3000, 5000, 100), ...steps(5000, 10000, 250), 10000];

const MULTI = "Pick as many as you like.";

export const STEPS: Step[] = [
  { title: "Crew", headline: "Who's in?", photo: HERO.paynes, screens: [
    [{ kind: "crew" }],
    [
      { kind: "chips", key: "type", label: "What kind of trip is it?", options: ["Buddies trip", "Annual trip", "Bachelor party", "Couples", "Family", "Work group", "Father and son"], multi: true, hint: MULTI },
      { kind: "chips", key: "must", label: "Anyone the trip can't happen without?", options: "crew", multi: true, hint: "We steer clear of dates they can't make." },
      { kind: "text", key: "diet", label: "Food, health or access needs", hint: "Allergies, bad knees, someone who needs a cart. Only you see this, and we use it to pick your trips.", placeholder: "Example: Kev needs a cart" },
    ],
  ] },
  { title: "Dates", headline: "When are we going?", photo: HERO.rams, screens: [
    [{ kind: "windows" }],
    [
      { kind: "availability" },
      { kind: "chips", key: "flex", label: "How firm are those dates?", options: ["Locked in", "A day either way", "Any weekend that month", "Wide open"] },
      { kind: "chips", key: "arr", label: "Arrival day", options: ["Play the day we land", "Land and settle in", "People arrive on different days"], multi: true },
    ],
  ] },
  { title: "Money", headline: "What's the number?", photo: HERO.tobacco, screens: [
    [
      { kind: "range", key: "target", label: "All in, per person", min: 500, max: 10000, step: 50, stops: BUDGET, ticks: [500, 1500, 3000, 5000, 10000], unit: "usd", hint: "Golf, lodging, food and getting there. Everyone still sets their own private max on the group link, and you never see whose is whose." },
      { kind: "chips", key: "ceil", label: "How hard is that number?", options: ["Hard ceiling", "Stretch for something special", "Money is not the issue"] },
      { kind: "chips", key: "pay", label: "How do you want to handle deposits?", options: ["Everyone pays their own", "I front it, they pay me back", "Split at booking"], booking: true },
    ],
  ] },
  { title: "Golf", headline: "What are we playing?", photo: HERO.streamsong, screens: [
    [
      { kind: "count", key: "rounds", label: "How many rounds?", min: 1, max: 8, hint: "We'll go with 3 if you skip this." },
      { kind: "chips", key: "prio", label: "What matters most?", options: ["Great courses", "Best value", "Easy logistics"], multi: true, hint: MULTI },
    ],
    [
      { kind: "chips", key: "style", label: "What kind of golf?", options: ["Links", "Ocean", "Desert", "Mountain", "Parkland", "Walking"], multi: true, hint: `${MULTI} Leave it blank if you're open.` },
      { kind: "chips", key: "level", label: "How good is the group?", options: ["Single digits", "Mid handicaps", "High handicaps", "New to golf"], multi: true, hint: "Tap everyone who's coming. It helps us skip courses that beat you up." },
      { kind: "chips", key: "guest", label: "Courses that make you stay at the resort?", options: ["Fine if it's worth it", "Skip them"], hint: "Pinehurst No. 2 and Shadow Creek work this way." },
    ],
    [
      { kind: "text", key: "mustPlay", label: "A course you have to play", hint: "We build around it.", placeholder: "Example: Tobacco Road" },
      { kind: "text", key: "played", label: "Courses you've already done", hint: "Separate with commas and we'll leave them out.", placeholder: "Example: Harbour Town, Caledonia" },
      { kind: "chips", key: "walk", label: "Walk or ride?", options: ["Walk", "Ride", "Mix", "Caddies please"], multi: true },
      { kind: "chips", key: "tee", label: "Tee times", options: ["First off", "Mid morning", "Afternoon", "36 in a day is fine"], multi: true },
    ],
  ] },
  { title: "Travel", headline: "How far will you go?", photo: HERO.kapalua, screens: [
    [
      { kind: "range", key: "fly", label: "Longest trip in, door to door", min: 1, max: 13, step: 1, ticks: [1, 4, 7, 10], unit: "hours", hint: "For whoever lives farthest away." },
      { kind: "range", key: "between", label: "Longest drive between courses", min: 10, max: 125, step: 5, ticks: [10, 45, 90], unit: "minutes" },
      { kind: "chips", key: "region", label: "Any part of the country?", options: ["Southeast", "Florida", "Northeast", "Midwest", "Southwest", "West", "Hawaii"], multi: true, hint: "Leave it blank for anywhere in the US." },
      { kind: "chips", key: "abroad", label: "Want to go farther?", options: ["Caribbean", "Mexico and Central America", "Canada", "Scotland", "Ireland", "England and Wales", "Spain and Portugal", "Europe and beyond"], multi: true, hint: "We only show trips abroad if you pick one. Everyone needs a passport, except for Puerto Rico." },
    ],
    [
      { kind: "chips", key: "stay", label: "Where do you want to sleep?", options: ["Split a house", "Hotel", "Resort on the course", "Cheapest that works"], multi: true, hint: MULTI },
      { kind: "chips", key: "share", label: "Room setup", options: ["Own room", "Two to a room", "Whatever"] },
      { kind: "chips", key: "car", label: "Getting around", options: ["Rental cars", "One big van", "Rideshare", "No driving"], multi: true },
    ],
  ] },
  { title: "Fun", headline: "What happens after 18?", photo: HERO.kiawah, screens: [
    [
      { kind: "chips", key: "event", label: "Want to catch a game or a show?", options: ["NFL", "College football", "NBA", "College hoops", "MLB", "NHL", "Concert", "Comedy or a show", "PGA Tour event", "Horse racing", "UFC or boxing", "Racing"], multi: true, hint: "We'll favor places that have it during your dates." },
      { kind: "text", key: "eventWho", label: "Any team or artist in mind?", placeholder: "Example: Eagles game, Zach Bryan" },
    ],
    [
      { kind: "chips", key: "off", label: "What's the vibe at night?", options: ["Dine out", "Take-out or delivery", "Nightlife", "Casino", "Beach", "Breweries", "Spa", "Early nights"], multi: true, hint: MULTI },
      { kind: "chips", key: "extras", label: "Make it a trip they talk about", options: ["Big steak dinner", "Distillery or brewery tour", "Boat day", "Fishing charter", "Short course at sunset", "Poker night", "Private chef", "Custom hats or polos", "Hike or outdoors", "Cigars"], multi: true, hint: MULTI },
    ],
    [
      { kind: "chips", key: "games", label: "Games and bets", options: ["Ryder Cup teams", "Skins", "Nassau", "Best ball", "Low stakes", "High stakes", "No betting"], multi: true, hint: MULTI },
      { kind: "chips", key: "non", label: "Anyone coming who doesn't golf?", options: ["No", "One or two", "Half the group"] },
    ],
  ] },
  { title: "Seal it", headline: "Last thing.", photo: HERO.edgewood, screens: [
    [
      { kind: "chips", key: "no", label: "Deal breakers", options: ["No red-eyes", "No connecting flights", "No sharing beds", "No walking-only courses", "No splitting the group"], multi: true, hint: "One of these can sink a trip later, so ask now." },
      { kind: "text", key: "notes", label: "Anything else we should know?", hint: "Write it like you'd text it. Only you see this, and we use it to pick your trips.", placeholder: "Example: It's my dad's 60th and he's never seen the Pacific", max: 600 },
      { kind: "deadline", label: "Vote by", hint: "The group sees this date. You decide when to close the vote." },
    ],
  ] },
];

export const QUESTIONS: Question[] = STEPS.flatMap((s) => s.screens.flat());

const TEXT_MAX = 300;

/** Keep only known questions with sane values. Used on every save. */
export function cleanAnswers(raw: unknown): Record<string, string | number | string[]> {
  const out: Record<string, string | number | string[]> = {};
  if (!raw || typeof raw !== "object") return out;
  const src = raw as Record<string, unknown>;
  for (const q of QUESTIONS) {
    if (!("key" in q)) continue;
    const v = src[q.key];
    if (q.kind === "chips" && Array.isArray(v)) {
      const picked = [...new Set(v.filter((x): x is string => typeof x === "string"))]
        .filter((x) => (q.options === "crew" ? x.length <= 64 : q.options.includes(x)))
        .slice(0, q.multi ? 40 : 1);
      if (picked.length) out[q.key] = picked;
    } else if (q.kind === "range" && typeof v === "number" && Number.isFinite(v)) {
      if (q.stops ? v <= q.max : v < q.max) out[q.key] = Math.max(q.min, v); // the far right means no limit
    } else if (q.kind === "count" && typeof v === "number" && Number.isInteger(v)) {
      out[q.key] = Math.min(q.max, Math.max(q.min, v));
    } else if (q.kind === "text" && typeof v === "string" && v.trim()) {
      out[q.key] = v.trim().slice(0, q.max ?? TEXT_MAX);
    }
  }
  return out;
}
