import type { PlayView } from "./play";
import type { FunItem } from "./fun";

export type TripCourse = {
  id: string; name: string; rank: number | null; lat: number; lng: number;
  /** Peak-season ballpark, USD. */
  fee: number;
  /** Rough guess, not checked against a published rate yet. */
  est: boolean;
  /** No price we trust yet, so the fee is a guess from similar courses nearby. */
  rough?: boolean;
  /** Requires a stay at the resort. */
  guest: boolean;
  /** 1-5, how far people fly for it. Used where there's no national rank. */
  stars?: number;
  /** Worth the trip but plays tough, for a group with newer golfers. `easier` is one nearby to play instead. */
  tough?: { easier: { id: string; name: string; fee: number; /** We have the numbers to say it's easier. */ sure: boolean } | null };
  /** The course's own website. Added on the way out, never saved with a trip. */ site?: string;
  /** The course's own site. Set for courses that aren't in our course pages yet. */
  url?: string;
};

export type Destination = {
  slug: string; name: string; area: string; state: string;
  /** Where to search for a place to stay. */
  town?: string;
  /** 1-4 lodging cost band. */
  lodging: number;
  season: number[]; stay: string; airport: string; airportMin: number;
  tags: string[]; courses: TripCourse[];
  /** Outside the lower 48 and Hawaii. Only offered when the captain asks for that part of the world. */
  abroad?: { country: string; know: string; /** Storm season runs June to November. */ storms?: true };
};

export type DateWindow = { id: string; start: string; end: string; /** The golfer who suggested it, when it wasn't the captain. */ by?: string };
/** Who can go when. Names for the captain, a count for everyone else. */
export type DateVotes = DateWindow & { yes: string[]; no: string[]; waiting: string[] };

export type AnswerValue = string | number | string[];
export type Answers = Record<string, AnswerValue | undefined>;

/** One line of what a trip costs each person. Ballpark, rounded to $25 so the lines add up. */
export type CostLine = { kind: "golf" | "stay" | "food" | "around"; amount: number; detail: string };

export type EngineGolfer = {
  id: string; name: string; homeAirport: string | null;
  /** Private. Only ever used server-side to count how many guys a trip fits. */
  maxBudget: number | null;
  canMake: Record<string, boolean>;
};

export type TravelLeg = { how: "drive" | "fly" | "unknown"; cost: number; hours: number };

/** Written by AI for the captain only. Can touch on private notes, so never send it to the group. */
export type AiNote = { why: string; headsUp: string | null };

/** An AI choice, saved so a reload or a vote uses exactly what the captain saw. */
export type SavedPick = AiNote & { label: string; destSlug: string; courseIds: string[]; windowId: string | null };
export type SavedPicks = {
  key: string; runs: number; summary: string; picks: SavedPick[];
  /** Write-ups for trips the captain swapped in, by `noteKey`. */
  notes?: Record<string, AiNote>; noteRuns?: number;
};

export type TripPick = {
  label: string;
  ai: AiNote | null;
  /** Written by the formula. Shows when there's nothing from AI. */
  plain: AiNote;
  destSlug: string; destName: string; area: string; stay: string;
  destAirport: string; airportMin: number;
  windowId: string | null; start: string; end: string; /** Nights that need a bed. */ nights: number; /** Most of the group flies through the first night. */ overnight: boolean;
  courses: TripCourse[];
  /** Everything but getting there. `costs` adds up to it. */
  baseCost: number; avgCost: number; costs: CostLine[];
  legs: (TravelLeg & { golferId: string; total: number })[];
  canMakeIt: number;
  /** null until at least MIN_BUDGETS guys set a private max. */
  budgetFit: { fits: number; of: number } | null;
  fun: FunItem[];
  longestHours: number; needsResortStay: boolean; inSeason: boolean;
  variants: number;
  /** Tough course id to the swap that puts the easier one in. */
  easier: Record<string, number>;
};

// ── The day by day ──────────────────────────────────────────────────────────
export const PARTS = ["morning", "midday", "afternoon", "evening"] as const;
export type Part = (typeof PARTS)[number];
export const PLAN_KINDS = ["golf", "food", "fun", "travel", "free"] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];
export type PlanItem = {
  id: string; day: string; part: Part; kind: PlanKind; title: string; note: string;
  /** Only when it's really booked. Added on the way out, never saved with the plan. */ booked?: { id: string; when: string }; time?: string;
};
export type PlanNote = { id: string; name: string; mine: boolean; itemId: string | null; day: string | null; vote: number; text: string | null };
/** null when the trip has no dates yet. */
export type PlanView = { days: string[]; items: PlanItem[]; notes: PlanNote[]; /** Still our draft, untouched. */ draft: boolean };

// ── What's booked ──────────────────────────────────────────────────────────
export const BOOKED_KINDS = ["tee", "stay", "ride"] as const;
export type BookedKind = (typeof BOOKED_KINDS)[number];
export type BookedThing = {
  id: string; kind: BookedKind; day: string; /** HH:MM, local to the trip. */ times: string[]; endDay: string | null; endTime: string | null;
  title: string; courseId: string | null; address: string | null; phone: string | null; note: string | null;
  /** Confirmation number. Only ever sent to the captain, or the company that added it. */ code: string | null;
  /** The company that added it, for the captain's page. */ from?: string | null;
};
/** How one golfer gets there or back. */
export type TravelLegView = { golferId: string; name: string; way: "in" | "out"; how: "fly" | "drive"; day: string; time: string | null; flight: string | null; airport: string | null };
/** What AI found in a confirmation, waiting for the captain to check it. */
export type FoundLeg = { day: string; time: string | null; flight: string | null; airport: string | null };
/** One person's flights from an email. `golferId` is null when we can't tell who it's for. */
export type FoundTrip = { golferId: string | null; who: string; in: FoundLeg | null; out: FoundLeg | null };
export type Found = { items: Omit<BookedThing, "id">[]; people: FoundTrip[]; check: string[] };
/** A forwarded email the captain needs to look at. `found` is null while we still can't read it. */
export type InboxItem = { id: string; from: string; found: Found | null };
/** What the winning company works with on its private page. */
export type CompanyBooking = { days: string[]; courses: TripCourse[]; rounds: number; where: string; booked: BookedThing[] };

/** How the captain is booking the golf, the rooms and the rides. */
export type BookBy = "company" | "self";
/** What the group sees about booking. The price only once a company is picked. */
export type BookingView = { by: BookBy | null; asked: number; quoted: number; won: { company: string; price: number; includes: CostLine["kind"][]; deposit: number | null } | null };

/** What the captain's browser gets. Never includes anyone's budget. */
export type CaptainGolfer = {
  id: string; name: string; homeAirport: string | null; handicap: number | null;
  canMake: Record<string, boolean>; isCaptain: boolean; answered: boolean; claimed: boolean; voted: boolean;
  /** Signed up for updates, and how. Never the number itself. */ reach: Reach["by"] | null;
};

/** One line in "Your trips". Trips only saved on this device have just a name. */
export type MyTrip = { slug: string; name: string; stage?: "replies" | "setup" | "vote" | "locked"; /** The day it was started. */ made?: string };

export type OptionView = {
  id: string; label: string; destSlug: string; destName: string;
  start: string; end: string; courses: TripCourse[];
  baseCost: number; avgCost: number; points: number; firsts: number;
  /** null on ballots sent before we broke prices out. Those leave food off. */
  costs: CostLine[] | null;
  destAirport: string; airportMin: number; stay: string; /** Most of the group flies through the first night. */ overnight: boolean;
};

/** What a company fills in. Same questions for everyone, so offers can be compared. */
export type Offer = {
  /** Referral fee they pay Tour It, in percent. Only for Corey: take it out before a captain sees the offer. */ fee?: number | null;
  /** USD per golfer. */
  price: number; includes: CostLine["kind"][]; extras: string[]; note: string; goodUntil: string | null; deposit: number | null; link: string | null; contact: string;
};
/** One message between a captain and a company. */
export type Talk = { id: string; mine: boolean; text: string; at: string };
/** What Rickie got out of a company's email, waiting for a person to check it. */
export type ReplyRead = {
  kind: "quote" | "question" | "pass" | "other"; /** USD per golfer. */ price: number | null; /** Their price in their words. */ said: string | null;
  includes: CostLine["kind"][]; extras: string[]; note: string; goodUntil: string | null; deposit: number | null; contact: string; question: string | null;
  /** Things to look at before approving. */ check: string[]; /** Rickie couldn't read it. */ byHand: boolean;
};
export type QuoteView = {
  id: string; company: string; status: "ASKING" | "SENT" | "QUOTED" | "PASSED" | "CHOSEN"; offer: Offer | null;
  /** The offer plus our ballpark for anything it leaves out. */
  allIn: number | null; missing: (CostLine["kind"] | "there")[];
  talk: Talk[];
};

/** How a golfer hears from us. `to` is only ever sent to that golfer. */
export type Reach = { by: "text" | "email"; to: string };
/** Something the captain told the group. */
export type TripUpdate = { id: string; text: string; sent: number; at: string };

/** What one golfer told us before we picked trips. */
export type Survey = { where: string[]; prio: string[]; level: string[]; food: string };
export type SurveyTotals = { replies: number; where: { name: string; n: number }[]; prio: { name: string; n: number }[]; level: { name: string; n: number }[]; food: string[] };

export type CaptainTrip = {
  /** The group answers a survey before we pick trips. null when the captain filled it all in. */ survey: (SurveyTotals & { size: number; by: string | null }) | null;
  /** Tied to a Tour It account, so it opens wherever that person signs in. */ onAccount: boolean;
  slug: string; name: string; status: "SETUP" | "VOTING" | "LOCKED";
  answers: Answers; windows: DateWindow[]; voteDeadline: string | null;
  pickedOptionId: string | null; golfers: CaptainGolfer[];
  options: (OptionView & { ai: AiNote | null; budgetFit: { fits: number; of: number } | null; canMakeIt: number })[];
  budgetsIn: number;
  /** Every date on the table and who can make it. The final call comes when the trip is locked in. */ dates: DateVotes[];
  /** The deadline day is over. Votes stop until the captain moves it. */
  voteClosed: boolean;
  /** Saved so the captain can get their link back. Never shown to the group. */
  email: string | null;
  /** Course websites for the locked-in trip, by course id. */
  sites: Record<string, string>;
  /** The town most of the locked-in trip's courses are in, for lodging searches. */
  town: string | null;
  /** null until the captain asks for quotes. */
  quotes: { askedAt: string; email: string; list: QuoteView[] } | null;
  bookBy: BookBy | null;
  plan: PlanView | null;
  /** Real tee times, rooms and rides, and how everyone gets there. Empty until it's locked in. */
  booked: BookedThing[]; travel: TravelLegView[];
  /** Scores and who owes who. null until it's locked in. */ play: PlayView | null;
  /** Where to forward confirmations. null until email is set up. */ address: string | null; inbox: InboxItem[];
  /** The captain's own sign-up. */
  reach: Reach | null; canText: boolean; updates: TripUpdate[];
};

export type GroupView = {
  /** Set while the group is filling in the survey. `askWhere` is off when the captain already chose the place. */ survey: { size: number; by: string | null; replies: number; askWhere: boolean } | null;
  slug: string; name: string; status: "SETUP" | "VOTING" | "LOCKED";
  captainName: string; voteDeadline: string | null; windows: (DateWindow & { /** How many said it works. */ yes: number })[];
  pickedOptionId: string | null;
  /** The deadline day is over. Votes stop until the captain moves it. */
  voteClosed: boolean;
  /** Course websites for the locked-in trip, by course id. */
  sites: Record<string, string>;
  /** The town most of the locked-in trip's courses are in, for lodging searches. */
  town: string | null;
  golfers: {
    id: string; name: string; claimed: boolean; voted: boolean; mine: boolean; /** Once it's locked in, so everyone sees the same net scores. */ handicap: number | null;
    /** What the captain filled in, so a golfer can fix it. Gone once the name is claimed. */
    prefill: { homeAirport: string | null; handicap: number | null; canMake: Record<string, boolean> } | null;
  }[];
  options: OptionView[];
  me: {
    id: string; name: string; homeAirport: string | null; handicap: number | null;
    maxBudget: number | null; canMake: Record<string, boolean>; answered: boolean; votes: string[]; reach: Reach | null; /** Only ever sent to its owner. */ email: string | null; survey: Survey | null;
  } | null;
  canText: boolean; updates: TripUpdate[];
  isCaptainDevice: boolean; /** We already have the captain's email, so don't ask twice. */ captainEmailed: boolean;
  /** Both only once a trip is locked in. */
  booking: BookingView | null; plan: PlanView | null;
  booked: BookedThing[]; travel: TravelLegView[]; play: PlayView | null;
  address: string | null;
};

/** How many trips the captain gets to look over, and the group votes on. */
export const TRIPS = 4;
