import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual, randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rateLimit";
import { place, withAirports } from "./places";
import { DESTINATIONS } from "./allDestinations";
import { budgetFit } from "./engine";
import { cleanAnswers, upgrade } from "./questions";
import { totals } from "./survey";
import { captainQuotes } from "./quotes";
import { bookedView, travelView } from "./bookedServer";
import { inboxView, tripAddress } from "./inbox";
import { playView } from "./playServer";
import { bookingView, planView } from "./planServer";
import { groupOvernight } from "./flights";
import { travel } from "./travel";
import { voteClosed } from "./deadline";
import { textsReady } from "./text";
import { reachView, recentUpdates } from "./updates";
import { safeSite } from "./booking";
import SITES from "./courseSites.json";
import type { AiNote, BookBy, PlanItem, CostLine, CaptainTrip, DateVotes, DateWindow, EngineGolfer, GroupView, OptionView, SavedPicks, Survey, TripCourse } from "./types";

// Group trips have no login. The captain's browser holds a secret key and each
// golfer's browser holds a secret for the name he claimed. Only hashes are
// stored. The tables have RLS on with no policies, so everything goes through
// these server routes. Never return maxBudget for anyone but its owner.

export const MAX_GOLFERS = 24;
const YEAR = 60 * 60 * 24 * 365;

export type TripRow = {
  id: string; slug: string; captainKeyHash: string; name: string; status: "SETUP" | "VOTING" | "LOCKED";
  answers: Record<string, string | number | string[]>; windows: DateWindow[]; voteDeadline: string | null; pickedOptionId: string | null;
  lockedAt: string | null; aiPicks: SavedPicks | null; contactEmail: string | null; quoteNote: string | null; quotesAskedAt: string | null;
  plan: { optionId: string; items: PlanItem[] } | null; bookBy: BookBy | null; /** The Tour It account that can open it from any device. */ captainUserId: string | null;
  /** How many are expected. Set means the group fills in a survey first. */ crewSize: number | null; surveyBy: string | null;
};
export type GolferRow = {
  id: string; tripId: string; name: string; homeAirport: string | null; handicap: number | null; maxBudget: number | null;
  canMake: Record<string, boolean>; isCaptain: boolean; claimHash: string | null; answeredAt: string | null; sortOrder: number;
  /** PRIVATE. Only the last four digits ever leave, and only to that golfer. */ phone: string | null; email: string | null; reachBy: "text" | "email" | null; reachTries: number;
  survey: Survey | null;
};
export type OptionRow = {
  id: string; label: string; destSlug: string; destName: string; startDate: string; endDate: string;
  courses: TripCourse[]; baseCost: number; avgCost: number; sortOrder: number; aiNote: AiNote | null; costs: CostLine[] | null;
};
type VoteRow = { golferId: string; optionId: string; rank: number };

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export const db = () => createAdminClient();
export const now = () => new Date().toISOString();
export const newId = () => randomUUID();
export const newSecret = () => randomBytes(24).toString("base64url");
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const same = (secret: string | undefined, stored: string | null) =>
  !!secret && !!stored && timingSafeEqual(Buffer.from(hash(secret)), Buffer.from(stored));

export function newSlug(name: string) {
  const words = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 28).replace(/-+$/, "") || "golf-trip";
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return `${words}-${[...randomBytes(8)].map((b) => abc[b % abc.length]).join("")}`;
}

export function limit(req: NextRequest, bucket: string, max: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`${bucket}:${ip}`, max, 60_000)) throw new ApiError(429, "Slow down a second and try again.");
}

export async function handle(fn: () => Promise<NextResponse>) {
  try {
    const res = await fn();
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (e) {
    if (e instanceof ApiError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[group-trips]", e);
    return NextResponse.json({ error: "Something went wrong on our end. Try again." }, { status: 500 });
  }
}
export async function body(req: NextRequest): Promise<Record<string, unknown>> {
  const raw = await req.text();
  if (raw.length > 60_000) throw new ApiError(413, "That's too much at once.");
  try {
    const j = JSON.parse(raw);
    if (j && typeof j === "object" && !Array.isArray(j)) return j;
  } catch {}
  throw new ApiError(400, "Bad request.");
}
/** Throw on a Supabase error instead of carrying on with half a write. */
export function ok<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

const cookie = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: YEAR };
const capName = (slug: string) => `tit_cap_${slug}`;
const golferName = (slug: string) => `tit_me_${slug}`;
export const setCaptain = (res: NextResponse, slug: string, k: string) => res.cookies.set(capName(slug), k, cookie);
export const setGolfer = (res: NextResponse, slug: string, id: string, k: string) => res.cookies.set(golferName(slug), `${id}.${k}`, cookie);

export async function loadTrip(slug: string): Promise<TripRow> {
  if (!/^[a-z0-9-]{4,60}$/.test(slug)) throw new ApiError(404, "We can't find that trip.");
  const t = ok(await db().from("GroupTrip").select("id,slug,captainKeyHash,name,status,answers,windows,voteDeadline,pickedOptionId,lockedAt,aiPicks,contactEmail,quoteNote,quotesAskedAt,plan,bookBy,captainUserId,crewSize,surveyBy").eq("slug", slug).maybeSingle());
  if (!t) throw new ApiError(404, "We can't find that trip. Check the link, or ask your captain for it again.");
  return { ...t, answers: upgrade(t.answers ?? {}) } as TripRow;
}
export const captainKey = (req: NextRequest, slug: string) => req.cookies.get(capName(slug))?.value;
/** A second key to the same trip, for a captain who signs in. Only our server can work it out, and it dies with the link to the account. */
export const accountKey = (t: TripRow) => (t.captainUserId ? createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update(`group-trip-captain:${t.id}:${t.captainUserId}`).digest("base64url") : null);
export const keyMatches = (k: string | undefined, t: TripRow) => { const a = accountKey(t); return same(k, t.captainKeyHash) || (!!a && same(k, hash(a))); };
export const isCaptain = (req: NextRequest, t: TripRow) => keyMatches(captainKey(req, t.slug), t);
/** Who's signed in to Tour It in this browser, if anyone. */
export async function signedIn(req: NextRequest): Promise<string | null> {
  if (!req.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  try { return (await (await createClient()).auth.getUser()).data.user?.id ?? null; } catch { return null; }
}
/** The email on a captain's Tour It account, for a trip that's tied to one. */
export async function accountEmail(userId: string | null | undefined): Promise<string | null> {
  if (!userId) return null;
  try { return (await db().auth.admin.getUserById(userId)).data.user?.email ?? null; } catch { return null; }
}
export async function captainTrip(req: NextRequest, slug: string) {
  const t = await loadTrip(slug);
  if (!isCaptain(req, t)) throw new ApiError(403, "Only the captain can open this page.");
  return t;
}
export function myGolfer(req: NextRequest, slug: string, golfers: GolferRow[]) {
  const [id, k] = (req.cookies.get(golferName(slug))?.value ?? "").split(".");
  const g = golfers.find((x) => x.id === id);
  return g && same(k, g.claimHash) ? g : null;
}

/** Whoever this phone is, or the name they just tapped. `secret` is set when they're new, so the caller can save the cookie. */
export async function claimGolfer(req: NextRequest, t: TripRow, golfers: GolferRow[], golferId: unknown): Promise<{ id: string; secret: string | null }> {
  const mine = myGolfer(req, t.slug, golfers);
  if (mine) return { id: mine.id, secret: null };
  const g = golfers.find((x) => x.id === golferId);
  if (!g) throw new ApiError(400, "Tap your name first.");
  if (g.isCaptain && !isCaptain(req, t)) throw new ApiError(403, `${g.name} is the captain. Captains answer from the device they made the trip on.`);
  const secret = newSecret();
  const won = ok(await db().from("GroupTripGolfer").update({ claimHash: hash(secret), updatedAt: now() }).eq("id", g.id).is("claimHash", null).select("id"));
  if (!won?.length) throw new ApiError(409, `Someone already answered as ${g.name} on another phone. Use that one.`);
  return { id: g.id, secret };
}

export async function loadGolfers(tripId: string) {
  return ok(await db().from("GroupTripGolfer").select("*").eq("tripId", tripId).order("sortOrder").order("createdAt")) as GolferRow[];
}
export async function loadBallot(tripId: string) {
  const [o, v] = await Promise.all([
    db().from("GroupTripOption").select("*").eq("tripId", tripId).order("sortOrder"),
    db().from("GroupTripVote").select("golferId,optionId,rank").eq("tripId", tripId).order("rank"),
  ]);
  return { options: ok(o) as OptionRow[], votes: ok(v) as VoteRow[] };
}

export const asEngine = (g: GolferRow): EngineGolfer => ({
  id: g.id, name: g.name, homeAirport: g.homeAirport, maxBudget: g.maxBudget, canMake: g.canMake ?? {},
});

/** Who can make each date. The captain put up the first ones, so those work for them unless they say otherwise. */
function dateVotes(t: TripRow, golfers: GolferRow[]): DateVotes[] {
  return t.windows.filter((w) => w.start && w.end).map((w) => {
    const says = (g: GolferRow) => g.canMake?.[w.id] ?? (g.isCaptain && !w.by ? true : null), who = (x: boolean | null) => golfers.filter((g) => says(g) === x).map((g) => g.name);
    return { ...w, yes: who(true), no: who(false), waiting: who(null) };
  });
}

/** Each course's own website, when we know it. */
export const withSites = (courses: TripCourse[]) => courses.map((c) => { const site = c.url ?? (SITES as Record<string, string>)[c.id]; return site ? { ...c, site } : c; });

function optionView(o: OptionRow, votes: VoteRow[], t: TripRow, golfers: GolferRow[]): OptionView {
  const d = DESTINATIONS.find((x) => x.slug === o.destSlug);
  const mine = votes.filter((v) => v.optionId === o.id);
  return {
    id: o.id, label: o.label, destSlug: o.destSlug, destName: o.destName, start: o.startDate, end: o.endDate,
    courses: withSites(o.courses), baseCost: o.baseCost, avgCost: o.avgCost, costs: o.costs ?? null,
    points: mine.reduce((s, v) => s + Math.max(0, 4 - v.rank), 0), firsts: mine.filter((v) => v.rank === 1).length,
    destAirport: d?.airport ?? "", airportMin: d?.airportMin ?? 0, stay: d?.stay ?? "", overnight: groupOvernight(golfers.map((g) => g.homeAirport), d?.airport ?? "", t.answers.zone),
  };
}

/**
 * For the booking links on a locked-in trip: each course's website, and the
 * town most of the courses are in, which makes a better lodging search than
 * a region name like "Central Florida".
 */
async function bookingInfo(o: OptionRow | null): Promise<{ sites: Record<string, string>; town: string | null }> {
  const ids = (o?.courses ?? []).map((c) => c.id).filter(Boolean);
  if (!ids.length) return { sites: {}, town: null };
  const { data, error } = await db().from("Course").select("id,websiteUrl,city,state").in("id", ids);
  if (error) { console.error("[group-trips] booking info", error.message); return { sites: {}, town: null }; }
  const rows = (data ?? []) as { id: string; websiteUrl: string | null; city: string | null; state: string | null }[];
  const sites: Record<string, string> = {};
  const towns = new Map<string, number>();
  for (const id of ids) {
    const c = rows.find((r) => r.id === id);
    if (!c) continue;
    const s = safeSite(c.websiteUrl); if (s) sites[c.id] = s;
    if (c.city?.trim() && c.state?.trim()) { const k = `${c.city.trim()}, ${c.state.trim()}`; towns.set(k, (towns.get(k) ?? 0) + 1); }
  }
  const town = [...towns.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return { sites, town };
}

export async function captainView(t: TripRow): Promise<CaptainTrip> {
  const [golfers, { options, votes }] = await Promise.all([loadGolfers(t.id), loadBallot(t.id)]);
  const o = options.find((x) => x.id === t.pickedOptionId) ?? null, [booked, legs] = await Promise.all([bookedView(t, o, true), travelView(t, o, golfers)]);
  const voted = new Set(votes.map((v) => v.golferId)), plan = await planView(t, o, golfers, golfers.find((g) => g.isCaptain)?.id ?? null, booked);
  return {
    survey: t.crewSize ? { ...totals(golfers), size: Math.max(t.crewSize, golfers.length), by: t.surveyBy } : null,
    slug: t.slug, name: t.name, status: t.status, answers: t.answers, windows: t.windows, onAccount: !!t.captainUserId,
    voteDeadline: t.voteDeadline, pickedOptionId: t.pickedOptionId,
    golfers: golfers.map((g) => ({
      id: g.id, name: g.name, homeAirport: g.homeAirport, handicap: g.handicap, canMake: g.canMake ?? {},
      isCaptain: g.isCaptain, answered: !!g.answeredAt, claimed: !!g.claimHash, voted: voted.has(g.id), reach: g.reachBy ?? null,
    })),
    options: options.map((o) => {
      const v = optionView(o, votes, t, golfers);
      const w = t.windows.find((x) => x.start === o.startDate && x.end === o.endDate);
      return {
        ...v,
        ai: o.aiNote ?? null,
        canMakeIt: w ? golfers.filter((g) => g.canMake?.[w.id] !== false).length : golfers.length,
        budgetFit: budgetFit(golfers.map(asEngine), (g) => o.baseCost + travel(g.homeAirport, v.destAirport, v.airportMin).cost),
      };
    }),
    budgetsIn: golfers.filter((g) => g.maxBudget != null).length, dates: dateVotes(t, golfers),
    voteClosed: t.status === "VOTING" && voteClosed(t.voteDeadline),
    email: t.contactEmail,
    ...(await bookingInfo(o)),
    quotes: await captainQuotes(t, o),
    bookBy: t.bookBy,
    reach: reachView(golfers.find((g) => g.isCaptain)), canText: textsReady(), updates: await recentUpdates(t.id),
    plan, play: await playView(t, o, plan, null, true), booked, travel: legs, address: tripAddress(t.slug), inbox: await inboxView(t, o?.id ?? null),
  };
}

export async function groupView(req: NextRequest, t: TripRow, meOverride?: string): Promise<GroupView> {
  const [golfers, { options, votes }] = await Promise.all([loadGolfers(t.id), loadBallot(t.id)]);
  const me = meOverride ? golfers.find((g) => g.id === meOverride) ?? null : myGolfer(req, t.slug, golfers);
  const voted = new Set(votes.map((v) => v.golferId));
  const o = options.find((x) => x.id === t.pickedOptionId) ?? null, [booked, legs] = await Promise.all([bookedView(t, o, false), travelView(t, o, golfers)]);
  const plan = await planView(t, o, golfers, me?.id ?? null, booked);
  return {
    survey: t.crewSize && t.status === "SETUP" ? { size: Math.max(t.crewSize, golfers.length), by: t.surveyBy, replies: golfers.filter((g) => g.answeredAt).length, askWhere: !t.answers.where && !t.answers.mustPlay } : null,
    slug: t.slug, name: t.name, status: t.status, voteDeadline: t.voteDeadline,
    windows: dateVotes(t, golfers).map((w) => ({ id: w.id, start: w.start, end: w.end, ...(w.by ? { by: w.by } : {}), yes: w.yes.length })), pickedOptionId: t.pickedOptionId,
    voteClosed: t.status === "VOTING" && voteClosed(t.voteDeadline),
    ...(t.status === "LOCKED" ? await bookingInfo(o) : { sites: {}, town: null }),
    captainName: golfers.find((g) => g.isCaptain)?.name ?? "Your captain",
    golfers: golfers.map((g) => ({ id: g.id, name: g.name, claimed: !!g.claimHash, voted: voted.has(g.id), mine: g.id === me?.id, handicap: t.status === "LOCKED" ? g.handicap : null,
      prefill: g.claimHash ? null : { homeAirport: g.homeAirport, handicap: g.handicap, canMake: g.canMake ?? {} },
    })),
    options: options.map((o) => optionView(o, votes, t, golfers)),
    me: me && {
      id: me.id, name: me.name, homeAirport: me.homeAirport, handicap: me.handicap, maxBudget: me.maxBudget,
      canMake: me.canMake ?? {}, answered: !!me.answeredAt, votes: votes.filter((v) => v.golferId === me.id).map((v) => v.optionId),
      reach: reachView(me), email: me.email ?? (me.isCaptain ? t.contactEmail : null), survey: me.survey ?? null,
    },
    canText: textsReady(), updates: await recentUpdates(t.id),
    isCaptainDevice: isCaptain(req, t), captainEmailed: isCaptain(req, t) && !!t.contactEmail,
    booking: await bookingView(t),
    plan, play: await playView(t, o, plan, me?.id ?? null, false), booked, travel: legs, address: tripAddress(t.slug),
  };
}

// ── Input cleaning ───────────────────────────────────────────────────────────

export const cleanName = (v: unknown, max = 40) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
/** A city ("Hoboken, NJ") or one airport ("JFK"). */
export const cleanHome = (v: unknown) => { const p = typeof v === "string" && v.length < 100 ? place(v) : null; return p ? withAirports(v as string, p.airports) : null; };
export const cleanHandicap = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) ? Math.round(Math.min(54, Math.max(-10, v)) * 10) / 10 : null;
export const cleanBudget = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(Math.min(20000, Math.max(100, v))) : null;
const isoDate = (v: unknown) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : "";
export const cleanDate = (v: unknown) => isoDate(v) || null;

export const MAX_DATES = 10;
export function cleanWindows(v: unknown): DateWindow[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  return v.slice(0, MAX_DATES).flatMap((w) => {
    const id = typeof w?.id === "string" && /^[A-Za-z0-9-]{1,40}$/.test(w.id) && !seen.has(w.id) ? w.id : "";
    const start = isoDate(w?.start), end = isoDate(w?.end);
    if (!id || (!start && !end)) return [];
    seen.add(id);
    const by = cleanName(w?.by);
    return [{ id, start, end, ...(by ? { by } : {}) }];
  });
}
export function cleanCanMake(v: unknown, windows: DateWindow[]) {
  const out: Record<string, boolean> = {};
  // Yes, no, or not said yet. Only a clear no ever counts against a date.
  if (v && typeof v === "object") for (const w of windows) { const x = (v as Record<string, unknown>)[w.id]; if (typeof x === "boolean") out[w.id] = x; }
  return out;
}

export type SetupInput = {
  name: string; answers: ReturnType<typeof cleanAnswers>; windows: DateWindow[]; voteDeadline: string | null;
  golfers: { id: string; name: string; homeAirport: string | null; handicap: number | null; canMake: Record<string, boolean> }[];
};
export function cleanSetup(b: Record<string, unknown>): SetupInput {
  const windows = cleanWindows(b.windows);
  const seen = new Set<string>();
  const golfers = (Array.isArray(b.golfers) ? b.golfers : []).slice(0, MAX_GOLFERS).flatMap((g) => {
    const name = cleanName(g?.name);
    const id = typeof g?.id === "string" && /^[0-9a-f-]{36}$/.test(g.id) ? g.id : "";
    if (!name || !id || seen.has(id)) return [];
    seen.add(id);
    return [{ id, name, homeAirport: cleanHome(g.homeAirport), handicap: cleanHandicap(g.handicap), canMake: cleanCanMake(g.canMake, windows) }];
  });
  if (!golfers.length) throw new ApiError(400, "Add at least your own name to start.");
  return { name: cleanName(b.name, 60) || "Golf trip", answers: cleanAnswers(b.answers), windows, voteDeadline: cleanDate(b.voteDeadline), golfers };
}
