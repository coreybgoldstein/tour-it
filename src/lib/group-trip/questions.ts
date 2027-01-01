// The captain's setup, one screen at a time. Nothing here is required.
// AI reads every answer when it picks the trips, the formula uses most of them,
// and what they tap under "Extras" goes on the day by day and in the
// request golf companies get. If an answer wouldn't change anything, don't ask.
import type { Photo } from "./photos";
import { HERO, tripPhoto } from "./photos";
import type { Answers } from "./types";

export type Unit = "usd" | "hours" | "minutes";
/** Only ask once another answer makes it matter. `any` is one of these options, `min` is at least this number. */
export type When = { key: string; any?: string[]; min?: number };
type Base = {
  /** Tucked under "More options". */ more?: boolean;
  when?: When;
};
export type Question = Base & (
  | { kind: "crew" }
  | { kind: "windows" }
  | { kind: "availability" }
  /** Every place we cover, in groups. */
  | { kind: "places"; key: "where"; label: string; hint?: string }
  | { kind: "chips"; key: string; label: string; options: string[] | "crew"; hint?: string; multi?: boolean;
      /** Can't go with the others, like "Flexible". */ solo?: string[]; /** Options that only make sense after another answer. */ only?: Record<string, When> }
  /** Tap a number. */
  | { kind: "count"; key: string; label: string; min: number; max: number; hint?: string }
  /** All the way right means no limit. `stops` spaces the values out by hand. */
  | { kind: "range"; key: string; label: string; min: number; max: number; step: number; stops?: number[]; ticks: number[]; unit: Unit; hint?: string }
  | { kind: "text"; key: string; label: string; hint?: string; placeholder?: string; max?: number }
  | { kind: "deadline"; label: string; hint?: string });

export type Screen = Question[];
export type Step = { title: string; headline: string; photo: Photo; screens: Screen[] };

const steps = (from: number, to: number, by: number) => Array.from({ length: Math.round((to - from) / by) }, (_, i) => from + i * by);
/** Fine steps where most trips land, bigger ones up top. */
const BUDGET = [...steps(500, 3000, 50), ...steps(3000, 5000, 100), ...steps(5000, 10000, 250), 10000];

export const ANYWHERE = "Anywhere";
/** One list for the whole world. `zone` is who it's close to home for. */
export const PLACES: { name: string; zone: string; options: { name: string; flag?: string; /** What's in it, when the name doesn't say. */ note?: string }[] }[] = [
  { name: "United States", zone: "US", options: [
    { name: "California" }, { name: "Arizona" }, { name: "Texas" }, { name: "Florida" }, { name: "Hawaii" },
    { name: "Northwest", note: "Oregon, Washington, Idaho" }, { name: "Mountain West", note: "Colorado, Utah, Idaho, Nevada" }, { name: "Southwest", note: "Las Vegas, Arizona, New Mexico, Palm Springs" },
    { name: "Midwest", note: "Michigan, Wisconsin, Missouri and more" }, { name: "Southeast", note: "Carolinas, Georgia, Tennessee and more" }, { name: "Northeast", note: "New York, New England and more" },
  ] },
  { name: "UK and Ireland", zone: "UKI", options: [{ name: "Scotland", flag: "gb-sct" }, { name: "Ireland", flag: "ie", note: "North and south" }, { name: "England and Wales", flag: "gb-eng" }] },
  { name: "Europe and Morocco", zone: "EU", options: [{ name: "Spain", flag: "es" }, { name: "Portugal", flag: "pt" }, { name: "France", flag: "fr" }, { name: "Italy, Greece and Turkey", note: "Plus Cyprus and Bulgaria" }, { name: "Northern Europe", note: "Netherlands, Sweden, Germany, Czechia, Iceland" }, { name: "Morocco", flag: "ma" }] },
  { name: "Canada, Mexico and the Caribbean", zone: "CAN", options: [{ name: "Canada", flag: "ca" }, { name: "Mexico and Central America", flag: "mx" }, { name: "Caribbean" }] },
];
const PLACE_NAMES = [ANYWHERE, ...PLACES.flatMap((p) => p.options.map((o) => o.name))];

const abroad = (slug: string, where: string): Photo => ({ path: tripPhoto(slug, [])!.path, name: tripPhoto(slug, [])!.name, where });

export const STEPS: Step[] = [
  { title: "Where", headline: "Where to?", photo: abroad("st-andrews", "Scotland"), screens: [[
    { kind: "places", key: "where", label: "Pick a place, or a few", hint: "Skip it and we'll stay close to home." },
    { kind: "range", key: "fly", label: "Longest trip there", min: 1, max: 25, step: 1, ticks: [2, 6, 12, 18], unit: "hours", hint: "Door to door, one way, for whoever lives farthest away." },
    { kind: "text", key: "mustPlay", label: "A course you have to play", hint: "We build around it.", placeholder: "Example: Lahinch" },
    { kind: "text", key: "played", label: "Courses you've already done", hint: "Separate with commas and we'll leave them out.", placeholder: "Example: Harbour Town, Caledonia", more: true },
  ]] },
  { title: "Crew", headline: "Who's in?", photo: HERO.paynes, screens: [[
    { kind: "crew" },
    { kind: "chips", key: "type", label: "What's the occasion?", options: ["Buddies trip", "Annual trip", "Bachelor party", "Bachelorette party", "Birthday", "Couples", "Family", "Work group"], multi: true },
    { kind: "chips", key: "level", label: "How good is the group?", options: ["Single digits", "Mid handicaps", "High handicaps", "New to golf"], multi: true, hint: "Tap everyone who's coming. We'll point out the big courses that play tough and offer an easier one." },
    { kind: "chips", key: "non", label: "Anyone coming who doesn't golf?", options: ["One or two", "Half the group"], more: true },
  ]] },
  { title: "Dates", headline: "When are we going?", photo: HERO.rams, screens: [[
    { kind: "windows" },
    { kind: "chips", key: "arr", label: "Arrival day", options: ["Play the day we land", "Land and settle in", "People arrive on different days", "Flexible"], multi: true, solo: ["Flexible"] },
    { kind: "availability", more: true },
    { kind: "chips", key: "must", label: "Anyone the trip can't happen without?", options: "crew", multi: true, hint: "We steer clear of dates they can't make.", more: true },
  ]] },
  { title: "Golf", headline: "What are we playing?", photo: HERO.streamsong, screens: [[
    { kind: "count", key: "rounds", label: "How many rounds?", min: 1, max: 8, hint: "We'll go with 3 if you skip this." },
    { kind: "chips", key: "double", label: "Up for 36 in a day?", options: ["Bring it on", "If it helps", "No thanks"], when: { key: "rounds", min: 3 } },
    { kind: "chips", key: "prio", label: "What matters most?", options: ["Bucket list courses", "Hidden gems", "Big views", "Best value", "Short drives", "Fun off the course"], multi: true, hint: "Pick your top two or three." },
    { kind: "chips", key: "style", label: "What kind of golf?", options: ["Links", "Ocean", "Desert", "Mountain", "Parkland", "Open to anything"], multi: true, solo: ["Open to anything"] },
    { kind: "chips", key: "walk", label: "Walk or ride?", options: ["Walk", "Ride", "Mix", "Caddies please"], multi: true },
    { kind: "chips", key: "tee", label: "Tee times", options: ["First off", "Mid morning", "Afternoon", "Flexible"], multi: true, solo: ["Flexible"] },
    { kind: "range", key: "between", label: "Longest drive between courses", min: 10, max: 125, step: 5, ticks: [10, 45, 90], unit: "minutes", more: true },
    { kind: "chips", key: "guest", label: "Courses that make you stay at the resort?", options: ["Fine if it's worth it", "Skip them"], hint: "Pinehurst No. 2 and Shadow Creek work this way.", more: true },
  ]] },
  { title: "Extras", headline: "Everything but the golf.", photo: HERO.kiawah, screens: [
    [
      { kind: "range", key: "target", label: "All in, per person", min: 500, max: 10000, step: 50, stops: BUDGET, ticks: [500, 1500, 3000, 5000, 10000], unit: "usd", hint: "In US dollars. Golf, lodging, food and getting there. Everyone sets their own private max later, and you never see whose is whose." },
      { kind: "chips", key: "ceil", label: "How hard is that number?", options: ["Hard ceiling", "Stretch for something special", "Money is not the issue"], when: { key: "target", min: 1 } },
      { kind: "chips", key: "stay", label: "Where do you want to sleep?", options: ["Split a house", "Hotel", "Resort on the course", "Cheapest that works"], multi: true },
      { kind: "chips", key: "share", label: "Room setup", options: ["Own room", "Two to a room", "Whatever"] },
      { kind: "chips", key: "car", label: "Getting around", options: ["Resort shuttles", "Rental cars", "One big van", "Rideshare", "Flexible"], multi: true, solo: ["Flexible"], only: { "Resort shuttles": { key: "stay", any: ["Resort on the course"] } } },
    ],
    [
      { kind: "chips", key: "fun", label: "What else do you want to do?", multi: true, hint: "We look for places that have it, put it on your day by day, and ask golf companies to work it into their quotes.",
        options: ["Great restaurants", "Group dinner", "Nights out", "Breweries and distilleries", "Casino", "Beach", "Spa", "Boat day", "Fishing charter", "Short course", "Hikes and outdoors", "Quiet nights", "Private chef"], only: { "Private chef": { key: "stay", any: ["Split a house"] } } },
      { kind: "text", key: "food", label: "Any food allergies or diets?", hint: "We pass this to the golf company if you ask for quotes, and remind you when it's time to book dinners. The group doesn't see it. Skip the names.", placeholder: "Example: one dairy allergy, one vegetarian", max: 200 },
      { kind: "chips", key: "event", label: "Catch a game or a show?", options: ["NFL", "College football", "NBA", "College hoops", "MLB", "NHL", "Concert", "Comedy or a show", "PGA Tour event", "Horse racing", "UFC or boxing", "Racing"], multi: true, hint: "We'll favor places that have it during your dates.", more: true },
      { kind: "text", key: "eventWho", label: "Any team or artist in mind?", placeholder: "Example: Eagles game, Zach Bryan", when: { key: "event", any: ["NFL", "College football", "NBA", "College hoops", "MLB", "NHL", "Concert", "Comedy or a show"] }, more: true },
      { kind: "chips", key: "no", label: "Deal breakers", options: ["No red-eyes", "No connecting flights", "No sharing beds", "No walking-only courses", "No splitting the group"], multi: true, more: true },
      { kind: "text", key: "notes", label: "Anything else we should know?", hint: "Bad knees, someone who needs a cart, a 60th birthday. Only you see this, and we use it to pick your trips.", placeholder: "Write it like you'd text it", max: 900 },
      { kind: "deadline", label: "Vote by", hint: "The group sees this date. You decide when to close the vote.", more: true },
    ],
  ] },
];

export const QUESTIONS: Question[] = STEPS.flatMap((s) => s.screens.flat());

export function meets(w: When | undefined, a: Answers) {
  if (!w) return true;
  const v = a[w.key];
  return w.any ? Array.isArray(v) && v.some((x) => w.any!.includes(x)) : typeof v === "number" && v >= (w.min ?? 0);
}

/** Trips started before Jan 2027 answered a longer list. Same answers, new homes. */
export function upgrade(raw: Record<string, unknown>): Record<string, unknown> {
  const old = ["region", "abroad", "diet", "off", "extras"].some((k) => k in raw) || (Array.isArray(raw.where) && raw.where.some((x) => String(x) in MOVED));
  const arr = (k: string) => (Array.isArray(raw[k]) ? (raw[k] as unknown[]).filter((x): x is string => typeof x === "string") : []);
  const was = { tee: arr("tee"), prio: arr("prio"), style: arr("style"), type: arr("type"), walk: arr("walk") };
  if (!old && !was.tee.includes("36 in a day is fine") && !was.prio.some((x) => x in PRIO) && !was.style.includes("Walking") && !was.type.includes("Father and son") && !arr("car").includes("No driving")) return raw;
  const out: Record<string, unknown> = { ...raw };
  const put = (k: string, v: string[]) => { const u = [...new Set(v)]; if (u.length) out[k] = u; else delete out[k]; };
  put("where", [...arr("where"), ...arr("region"), ...arr("abroad")].flatMap((x) => MOVED[x] ?? [x]));
  put("fun", [...arr("fun"), ...[...arr("off"), ...arr("extras")].flatMap((x) => (x in FUN_WAS ? (FUN_WAS[x] ? [FUN_WAS[x]!] : []) : [x]))]);
  put("tee", was.tee.filter((x) => x !== "36 in a day is fine"));
  if (was.tee.includes("36 in a day is fine") && !arr("double").length) out.double = ["Bring it on"];
  put("prio", was.prio.map((x) => PRIO[x] ?? x));
  put("style", was.style.filter((x) => x !== "Walking"));
  if (was.style.includes("Walking")) put("walk", [...was.walk, "Walk"]);
  put("type", was.type.map((x) => (x === "Father and son" ? "Family" : x)));
  put("car", arr("car").map((x) => (x === "No driving" ? "Rideshare" : x)));
  const notes = [raw.diet, raw.notes].filter((x): x is string => typeof x === "string" && !!x.trim()).join(". ");
  if (notes) out.notes = notes;
  for (const k of ["region", "abroad", "diet", "off", "extras"]) delete out[k];
  return out;
}
const PRIO: Record<string, string> = { "Great courses": "Bucket list courses", "Easy logistics": "Short drives" };
/** What "More of Europe" used to cover. */
const REST = ["Italy, Greece and Turkey", "Northern Europe"];
const MOVED: Record<string, string[]> = { "Spain and Portugal": ["Spain", "Portugal"], "Europe and beyond": ["France", ...REST, "Morocco"], "More of Europe": REST, West: ["California", "Northwest", "Mountain West"] };
const FUN_WAS: Record<string, string | null> = {
  "Dine out": "Great restaurants", "Take-out or delivery": null, Nightlife: "Nights out", Breweries: "Breweries and distilleries", "Distillery or brewery tour": "Breweries and distilleries", "Early nights": "Quiet nights",
  "Big steak dinner": "Group dinner", "Short course at sunset": "Short course", "Hike or outdoors": "Hikes and outdoors", "Poker night": null, "Custom hats or polos": null, Cigars: null,
};

/** Who's planning, going by the clock on their phone. Only used when nobody has said where they live. */
export const ZONES = ["US", "CAN", "LATAM", "UKI", "EU", "ANY"];

const TEXT_MAX = 300;

/** Keep only known questions with sane values. Used on every save. */
export function cleanAnswers(raw: unknown): Record<string, string | number | string[]> {
  const out: Record<string, string | number | string[]> = {};
  if (!raw || typeof raw !== "object") return out;
  const src = upgrade(raw as Record<string, unknown>);
  if (typeof src.zone === "string" && ZONES.includes(src.zone)) out.zone = src.zone;
  for (const q of QUESTIONS) {
    if (!("key" in q)) continue;
    const v = src[q.key];
    if ((q.kind === "chips" || q.kind === "places") && Array.isArray(v)) {
      const options = q.kind === "places" ? PLACE_NAMES : q.options, solo = q.kind === "places" ? [ANYWHERE] : q.solo ?? [];
      let picked = [...new Set(v.filter((x): x is string => typeof x === "string"))].filter((x) => (options === "crew" ? x.length <= 64 : options.includes(x)));
      if (picked.length > 1 && picked.some((x) => solo.includes(x))) picked = picked.filter((x) => !solo.includes(x));
      picked = picked.slice(0, q.kind === "places" || q.multi ? 40 : 1);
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

const FOOD = /allerg|intoleran|celiac|coeliac|gluten|dairy|lactose|vegan|vegetarian|pescatarian|kosher|halal|shellfish|peanut|nut[- ]free/i;
/** What to tell whoever's cooking. Older trips only have it in the captain's private notes, so check those too. Captain's eyes only until he okays sending it. */
export function foodNeeds(a: Record<string, unknown>): string {
  if (typeof a.food === "string" && a.food.trim()) return a.food.trim();
  return typeof a.notes === "string" ? a.notes.split(/[.;\n]+/).map((s) => s.trim()).filter((s) => FOOD.test(s)).join(". ").slice(0, 200) : "";
}
