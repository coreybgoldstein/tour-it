import "server-only";
import { createHash, createHmac, randomBytes, randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { DESTINATIONS } from "./allDestinations";
import { bedNights, groupOvernight, landDay } from "./flights";
import { day, near25, span } from "./format";
import { CANONICAL_HOST } from "@/lib/seo";
import { live, send, tellOwner } from "./mail";
import { companyBooking } from "./bookedServer";
import { hideContacts, talk, threads } from "./messages";
import { tellCaptain } from "./updates";
import { ApiError, cleanDate, cleanName, type OptionRow, type TripRow } from "./server";
import { combine } from "./survey";
import type { CostLine, Offer, QuoteView, TripCourse, Survey } from "./types";

// Rickie, the quotes agent. A captain asks once, we line up a request for each
// company that covers the area, Corey sends them, and each company answers the
// same short form from a private link, or just replies to the email. No company
// sees a name, an email or a budget. Questions go through us, both ways.

const db = () => createAdminClient();
const now = () => new Date().toISOString();
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
function ok<T>(r: { data: T; error: { message: string } | null }): T { if (r.error) throw new Error(r.error.message); return r.data; }
/** Links in emails and texts. Live ones always use the real address, since a captain's browser is only known there. */
export const SITE = () => (live() ? CANONICAL_HOST : process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || CANONICAL_HOST);

export const KINDS: CostLine["kind"][] = ["golf", "stay", "food", "around"];
export const EXTRAS = ["Taxes and fees", "Carts", "Airport transfers", "Breakfast", "One free golfer", "Replays"];

export type Brief = {
  where: string; area: string; dates: string; start: string; end: string; /** Nights that need a bed. */ nights: number; /** Set when most of them fly overnight and land the day after `start`. */ lands?: string; golfers: number; rounds: number;
  courses: string[]; wants: { label: string; value: string }[]; note: string | null;
};
export type Partner = { id: string; name: string; kind: string; areas: string[]; email: string | null; phone: string | null; contactUrl: string | null; status: string; notes: string | null; sourceUrl: string | null; checkedAt: string | null };
export type QuoteRow = {
  id: string; tripId: string; optionId: string; partnerId: string; status: "DRAFT" | "SENT" | "QUOTED" | "PASSED" | "CHOSEN" | "SKIPPED";
  brief: Brief; sentAt: string | null; openedAt: string | null; respondedAt: string | null; offer: Offer | null; createdAt: string; replyCode: string | null;
};

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
export const cleanEmail = (v: unknown) => (typeof v === "string" && v.length < 200 && EMAIL.test(v.trim()) ? v.trim() : null);

/** Which companies cover a place. Better local ones first, then anyone who does the whole country. */
export async function partnersFor(state: string, abroad: boolean) {
  const all = ok(await db().from("TripPartner").select("*").neq("status", "PAUSED").neq("kind", "AFFILIATE").order("name")) as Partner[];
  const s = state.split("-")[0];
  return all.filter((p) => p.areas.includes(s) || (!abroad && p.areas.includes("US"))).sort((a, b) => +b.areas.includes(s) - +a.areas.includes(s));
}

const FOOD_LABEL = "Food allergies and diets";
/** Everything a company needs to price it, and nothing about who's going. */
function briefFor(t: TripRow, o: OptionRow, golfers: number, homes: (string | null)[]): Brief {
  const d = DESTINATIONS.find((x) => x.slug === o.destSlug);
  const overnight = groupOvernight(homes, d?.airport ?? "", t.answers.zone), lands = landDay(o.startDate, o.endDate, overnight);
  const list = (k: string) => (Array.isArray(t.answers[k]) ? (t.answers[k] as string[]).join(", ") : "");
  const wants = [["Lodging", "stay"], ["Rooms", "share"], ["Getting around", "car"], ["Walk or ride", "walk"], ["Tee times", "tee"], ["36 in a day", "double"], ["Skill level", "level"], ["Group type", "type"], ["Would love to work in", "fun"], ["Might want tickets to", "event"], ["Deal breakers", "no"]]
    .map(([label, k]) => ({ label, value: list(k) })).filter((x) => x.value);
  // Only what the captain typed or okayed for companies, never pulled from his private notes.
  if (typeof t.answers.food === "string" && t.answers.food) wants.push({ label: FOOD_LABEL, value: t.answers.food });
  return {
    where: o.destName, area: d ? `${d.area}, ${d.abroad?.country ?? d.state.slice(0, 2)}` : o.destName, dates: span(o.startDate, o.endDate), start: o.startDate, end: o.endDate,
    nights: bedNights(o.startDate, o.endDate, overnight), ...(lands !== o.startDate ? { lands } : {}), golfers, rounds: typeof t.answers.rounds === "number" ? t.answers.rounds : 3,
    courses: o.courses.map((c: TripCourse) => c.name), wants, note: t.quoteNote,
  };
}

/** For the company that won. They may be the ones booking dinners. */
const foodLine = (b: Brief) => { const f = b.wants.find((w) => w.label === FOOD_LABEL)?.value; return f ? `Food allergies and diets in the group: ${f}. Please tell any restaurant or hotel you book for them.\n\n` : ""; };

/** False once they've locked in again after asking. */
const stillAsked = (t: TripRow) => !!t.quotesAskedAt && (!t.lockedAt || t.quotesAskedAt >= t.lockedAt);

/** The captain's one tap. Lines up a draft for every company that fits. Nothing is sent from here. */
export async function askForQuotes(t: TripRow, b: Record<string, unknown>) {
  if (t.status !== "LOCKED" || !t.pickedOptionId) throw new ApiError(409, "Lock in a trip first, then we can get quotes on it.");
  const email = cleanEmail(b.email);
  if (!email) throw new ApiError(400, "Check that email address.");
  if (b.agree !== true) throw new ApiError(400, "Tick the box so we can share the trip details.");
  const note = typeof b.note === "string" ? b.note.replace(/\s+/g, " ").trim().slice(0, 600) || null : null;
  const answers = { ...t.answers };
  if (typeof b.food === "string") { const food = b.food.replace(/\s+/g, " ").trim().slice(0, 1500); if (food) answers.food = food; else delete answers.food; }
  const o = ok(await db().from("GroupTripOption").select("*").eq("id", t.pickedOptionId).maybeSingle()) as OptionRow | null;
  if (!o) throw new ApiError(404, "We can't find that trip. Refresh and try again.");
  if (!o.startDate) throw new ApiError(409, "Companies need dates to give you a price. Reopen the vote and add some.");
  const count = ok(await db().from("GroupTripGolfer").select("id,survey,maxBudget,answeredAt,homeAirport").eq("tripId", t.id)) as { id: string; survey: Survey | null; maxBudget: number | null; answeredAt: string | null; homeAirport: string | null }[];
  const have = ok(await db().from("GroupTripQuote").select("partnerId").eq("tripId", t.id).eq("optionId", o.id)) as { partnerId: string }[];
  const d = DESTINATIONS.find((x) => x.slug === o.destSlug);
  const fits = (await partnersFor(d?.state ?? "", !!d?.abroad)).filter((p) => !have.some((h) => h.partnerId === p.id));

  ok(await db().from("GroupTrip").update({ answers, contactEmail: email, quoteNote: note, bookBy: "company", quotesAskedAt: stillAsked(t) ? t.quotesAskedAt : now(), updatedAt: now() }).eq("id", t.id));
  // What the group asked for goes along, but never the number we worked out from their budgets.
  const all = combine(answers, count);
  if (answers.target == null) delete all.target;
  if (typeof b.food === "string") { if (answers.food) all.food = answers.food; else delete all.food; }
  const brief = briefFor({ ...t, answers: all as TripRow["answers"], quoteNote: note }, o, t.crewSize && count.length < t.crewSize ? t.crewSize : count.length, count.map((g) => g.homeAirport));
  if (fits.length) ok(await db().from("GroupTripQuote").insert(fits.map((p) => ({ id: randomUUID(), tripId: t.id, optionId: o.id, partnerId: p.id, brief }))));
  if (!stillAsked(t)) await tellOwner(`Quote request: ${brief.golfers} golfers, ${brief.where}`, `${brief.golfers} golfers want quotes on ${brief.where}, ${brief.dates}.\n\nRickie lined up ${fits.length} ${fits.length === 1 ? "company" : "companies"}. Nothing goes out until you send it:\n${SITE()}/admin/quotes`);
}

/** Adds our own ballpark for whatever an offer leaves out, so $900 without rooms doesn't beat $1,100 with them. */
export function compare(offer: Offer, costs: CostLine[] | null, there: number) {
  const left = KINDS.filter((k) => !offer.includes.includes(k));
  const add = left.reduce((s, k) => s + (costs?.find((c) => c.kind === k)?.amount ?? 0), 0);
  return { allIn: near25(offer.price + add + there), missing: [...left, "there" as const] };
}

/** What the captain sees. Prices only count once they're in. */
export async function captainQuotes(t: TripRow, o: OptionRow | null) {
  if (!o || t.status !== "LOCKED" || !t.quotesAskedAt) return null;
  const rows = ok(await db().from("GroupTripQuote").select("*,partner:TripPartner(name)").eq("tripId", t.id).eq("optionId", o.id).neq("status", "SKIPPED").order("createdAt")) as (QuoteRow & { partner: { name: string } })[];
  if (!rows.length && !stillAsked(t)) return null; // They locked in a different trip since asking.
  const there = Math.max(0, o.avgCost - o.baseCost), said = await threads(rows.map((q) => q.id));
  const list = rows.map((q): QuoteView => {
    const c = q.offer ? compare(q.offer, o.costs, there) : null;
    return { id: q.id, company: q.partner.name, status: q.status === "DRAFT" || q.status === "SKIPPED" ? "ASKING" : q.status, talk: talk(said.get(q.id), "CAPTAIN", q.status === "CHOSEN"),
      offer: q.offer && (q.status === "CHOSEN" ? { ...q.offer, fee: undefined } : { ...q.offer, fee: undefined, note: hideContacts(q.offer.note), contact: "" }), allIn: c?.allIn ?? null, missing: c?.missing ?? [] };
  }).sort((x, y) => (x.allIn ?? 1e9) - (y.allIn ?? 1e9));
  return { askedAt: t.quotesAskedAt, email: t.contactEmail ?? "", list };
}

export async function chooseQuote(t: TripRow, id: string) {
  if (t.status !== "LOCKED") throw new ApiError(409, "Lock in the trip first.");
  const taken = ok(await db().from("GroupTripQuote").select("id").eq("tripId", t.id).eq("optionId", t.pickedOptionId ?? "").eq("status", "CHOSEN")) as { id: string }[];
  if (taken.length) throw new ApiError(409, "You already picked a company for this trip.");
  // A unique index backs this up if two taps land at once.
  const won = ok(await db().from("GroupTripQuote").update({ status: "CHOSEN", updatedAt: now() }).eq("id", id).eq("tripId", t.id).eq("optionId", t.pickedOptionId ?? "").eq("status", "QUOTED").select("id,brief,partner:TripPartner(name)")) as unknown as { brief: Brief; partner: { name: string } }[];
  if (!won.length) throw new ApiError(409, "That offer isn't open anymore. Refresh to see the latest.");
  await tellOwner(`${won[0].partner.name} won ${won[0].brief.where}`, `The captain picked ${won[0].partner.name} for ${won[0].brief.golfers} golfers, ${won[0].brief.dates}.\nSend them the news here. They'll sort the deposit and tee times with the captain through Tour It:\n${SITE()}/admin/quotes`);
}

// ── The company's side ───────────────────────────────────────────────────────

export type Full = QuoteRow & { partner: Partner; trip: { status: string; pickedOptionId: string | null; contactEmail: string | null; slug: string; name: string } };
const FULL = "*,partner:TripPartner(*),trip:GroupTrip(status,pickedOptionId,contactEmail,slug,name)";
/** Our own practice trips share the live database. They must never reach a real company. */
export function notATest(q: Full) {
  if (live() && /^test\b/i.test(q.trip.name.trim())) throw new ApiError(409, "That's a test trip, so it can't email a real company.");
}

export async function byToken(token: string): Promise<Full> {
  const q = /^[\w-]{20,60}$/.test(token) ? (ok(await db().from("GroupTripQuote").select(FULL).eq("tokenHash", sha(token)).maybeSingle()) as Full | null) : null;
  if (!q || q.status === "SKIPPED") throw new ApiError(404, "We can't find that request. Check the link in the email.");
  return q;
}
export const isOpen = (q: Full) => q.trip.status === "LOCKED" && q.trip.pickedOptionId === q.optionId;

export async function companyView(q: Full) {
  return {
    company: q.partner.name, brief: q.brief, offer: q.offer, extras: EXTRAS,
    state: !isOpen(q) ? "closed" as const : q.status === "CHOSEN" ? "won" as const : q.status === "PASSED" ? "passed" as const : q.offer ? "quoted" as const : "open" as const,
    talk: talk((await threads([q.id])).get(q.id), "COMPANY", q.status === "CHOSEN"),
    booking: q.status === "CHOSEN" && isOpen(q) ? await companyBooking(q.tripId, q.optionId, q.id, q.brief.rounds) : null,
  };
}

const money = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 && v <= max ? Math.round(v) : null);
export function cleanOffer(b: Record<string, unknown>): Offer {
  const price = money(b.price, 50_000);
  if (!price || price < 50) throw new ApiError(400, "Add a price per golfer in US dollars.");
  const has = (v: unknown) => (Array.isArray(v) ? v : []);
  const includes = KINDS.filter((k) => has(b.includes).includes(k));
  if (!includes.length) throw new ApiError(400, "Tick what the price covers.");
  const contact = cleanName(b.contact, 120);
  if (!contact) throw new ApiError(400, "Add who they should ask for, with a phone or email.");
  let link: string | null = null;
  if (typeof b.link === "string" && b.link.trim()) {
    try { const u = new URL(b.link.trim()); if (u.protocol === "https:" && u.href.length < 500) link = u.href; } catch {}
    if (!link) throw new ApiError(400, "The link needs to start with https://");
  }
  return { price, includes, extras: EXTRAS.filter((x) => has(b.extras).includes(x)), note: typeof b.note === "string" ? b.note.trim().slice(0, 900) : "", fee: typeof b.fee === "number" && Number.isFinite(b.fee) && b.fee >= 0 && b.fee <= 50 ? b.fee : null, goodUntil: cleanDate(b.goodUntil), deposit: money(b.deposit, 50_000), link, contact };
}

/** The same quote whether they used the form or Rickie read it from an email. */
export const saveOffer = (q: Full, b: Record<string, unknown>) => record(q, cleanOffer(b));
export const savePass = (q: Full) => record(q, null);
async function record(q: Full, offer: Offer | null) {
  if (q.status === "CHOSEN") throw new ApiError(409, "They already picked this offer, so it's set. Send a message instead.");
  if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so the request is closed.");
  const pass = !offer;
  ok(await db().from("GroupTripQuote").update({ status: pass ? "PASSED" : "QUOTED", offer, respondedAt: now(), updatedAt: now() }).eq("id", q.id).neq("status", "CHOSEN"));
  if (!pass && !q.offer) await tellCaptain({ id: q.tripId, ...q.trip }, {
    short: `${q.partner.name} sent a price for ${q.brief.where}. See it next to the others:`, subject: `${q.partner.name} sent a quote for ${q.brief.where}`,
    text: `Good news, ${q.partner.name} came back with a price for your ${q.brief.where} trip.\n\nSee it next to the others:\n${SITE()}/plan/${q.trip.slug}\n\nThey don't have your name or email. Got a question for them? Ask it on that same page.\n\nCorey\nTour It`,
  });
}
export async function answer(token: string, b: Record<string, unknown>) {
  const q = await byToken(token);
  await (b.pass === true ? savePass(q) : saveOffer(q, b));
  return byToken(token);
}
export const opened = async (q: Full) => { if (!q.openedAt) await db().from("GroupTripQuote").update({ openedAt: now() }).eq("id", q.id); };

// ── Corey's side ─────────────────────────────────────────────────────────────

export const fullQuote = async (id: string) => ok(await db().from("GroupTripQuote").select(FULL).eq("id", id).maybeSingle()) as Full | null;

/** A company's link stays the same for good, so an older email still opens. */
const linkToken = (id: string) => createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update(`gt-quote-link:${id}`).digest("base64url").slice(0, 32);
export async function companyLink(q: { id: string }) {
  const token = linkToken(q.id);
  ok(await db().from("GroupTripQuote").update({ tokenHash: sha(token) }).eq("id", q.id));
  return `${SITE()}/q/${token}`;
}
/** 16 letters and numbers for the reply address. Email addresses don't keep capitals. */
const newCode = () => Array.from(randomBytes(16), (x) => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join("");

/** What a company gets. `link` is filled in when it's sent. `form` is the version pasted into a website form, where there's no email to reply to. */
export function draft(q: { brief: Brief; partner: { name: string } }, link = "[their private link]", form = false) {
  const b = q.brief;
  return {
    subject: `${b.golfers} golfers, ${b.where}, ${b.dates}: can you quote it?`,
    text: `Hi ${q.partner.name} team,\n\nI run Tour It, where golf groups plan and vote on trips. A group of ${b.golfers} just voted on ${b.where} and wants a real price, so I'd love for you to have a shot at it.\n\nDates: ${b.dates}, ${b.end.slice(0, 4)} (${b.nights} nights)${b.lands ? `\nArriving: most of them fly overnight and land ${day(b.lands, { weekday: "long", month: "long", day: "numeric" })}, so lodging starts that day` : ""}\nGolf: ${b.rounds} rounds\nCourses they picked:${b.courses.map((c) => `\n  * ${c}`).join("")}${b.wants.map((w) => `\n${w.label}: ${w.value}`).join("")}${b.note ? `\nFrom the captain: ${b.note}` : ""}\n\nYou can send a price here in a couple of minutes, no account needed:\n${link}\n\n${form ? "Or email me at corey@touritgolf.com" : "Or just reply to this email"} with your price per golfer and what it covers. If you have a question for the group, ask away and I'll get you an answer.\n\nThe captain sees every offer side by side, priced the same way. If you can do better with different courses or rooms, put that in the notes. If it's not a fit, there's a button to pass and I won't chase you.\n\nOne thing on our side: if they book with you, we ask for the referral fee you'd pay a travel advisor. Tell me what yours is, and please keep the group's price the same either way.\n\nThanks for taking a look,\nCorey\nTour It, touritgolf.com`,
  };
}

export async function adminList() {
  const [quotes, partners] = await Promise.all([
    db().from("GroupTripQuote").select(FULL).order("createdAt", { ascending: false }).limit(300),
    db().from("TripPartner").select("*").order("name"),
  ]);
  const said = await threads((ok(quotes) as Full[]).filter((q) => q.status !== "DRAFT").map((q) => q.id));
  return {
    quotes: (ok(quotes) as Full[]).map((q) => ({
      messages: said.get(q.id) ?? [],
      id: q.id, tripId: q.tripId, status: q.status, brief: q.brief, offer: q.offer, sentAt: q.sentAt, openedAt: q.openedAt, respondedAt: q.respondedAt, createdAt: q.createdAt,
      closed: !isOpen(q), partner: { id: q.partner.id, name: q.partner.name, email: q.partner.email, phone: q.partner.phone, contactUrl: q.partner.contactUrl, notes: q.partner.notes }, mail: draft(q, undefined, !q.partner.email),
    })),
    partners: ok(partners) as Partner[],
  };
}

/** One request, by email. */
async function mailIt(q: Full) {
  notATest(q);
  const url = await companyLink(q), replyCode = q.replyCode ?? newCode();
  ok(await db().from("GroupTripQuote").update({ replyCode, status: "SENT", sentAt: now(), updatedAt: now() }).eq("id", q.id));
  try { await send({ to: q.partner.email!, replyCode, ...draft(q, url) }); }
  catch (e) {
    ok(await db().from("GroupTripQuote").update({ status: q.status, sentAt: q.sentAt }).eq("id", q.id));
    throw new ApiError(502, `That didn't send: ${e instanceof Error ? e.message : "try again"}`);
  }
}

export async function adminAct(b: Record<string, unknown>) {
  const id = typeof b.id === "string" ? b.id : "";
  if (b.action === "sendAll") { // Every company on one trip that hasn't been asked and has an email.
    const list = (ok(await db().from("GroupTripQuote").select(FULL).eq("tripId", id).eq("status", "DRAFT")) as Full[]).filter((q) => isOpen(q) && q.partner.email && q.partner.status !== "PAUSED");
    if (!list.length) throw new ApiError(409, "Nobody left to email on this trip.");
    notATest(list[0]);
    let sent = 0;
    const missed: string[] = [];
    for (const q of list) {
      // Claim it first, so two taps can't write to a company twice.
      const mine = ok(await db().from("GroupTripQuote").update({ status: "SENT", sentAt: now() }).eq("id", q.id).eq("status", "DRAFT").select("id")) as unknown[];
      if (!mine.length) continue;
      try { await mailIt(q); sent++; } catch (e) {
        missed.push(q.partner.name);
        await db().from("GroupTripQuote").update({ status: "DRAFT", sentAt: null }).eq("id", q.id); // back in the pile, so it can be tried again
        console.error("[group-trips] send all", q.partner.name, e instanceof Error ? e.message : e);
      }
      if (live()) await new Promise((r) => setTimeout(r, 600)); // our email service only takes a couple a second
    }
    return { sent, missed };
  }
  if (b.action === "partner") {
    const email = b.email === "" ? null : cleanEmail(b.email);
    if (b.email && !email) throw new ApiError(400, "Check that email address.");
    const status = ["NEW", "READY", "PAUSED"].includes(String(b.status)) ? String(b.status) : "NEW";
    ok(await db().from("TripPartner").update({ email, status, updatedAt: now() }).eq("id", id));
    return;
  }
  const q = ok(await db().from("GroupTripQuote").select(FULL).eq("id", id).maybeSingle()) as Full | null;
  if (!q) throw new ApiError(404, "We can't find that quote.");
  if (b.action === "skip") {
    if (q.status !== "DRAFT") throw new ApiError(409, "That one already went out.");
    ok(await db().from("GroupTripQuote").update({ status: "SKIPPED", updatedAt: now() }).eq("id", id));
    return;
  }
  if (b.action === "tellWinner") {
    if (q.status !== "CHOSEN" || !q.partner.email) throw new ApiError(409, "Nothing to send on that one.");
    notATest(q);
    await send({ to: q.partner.email, replyCode: q.replyCode, subject: `You got it: ${q.brief.golfers} golfers, ${q.brief.where}`, text: `Hi ${q.partner.name} team,\n\nGood news, the group picked your offer for ${q.brief.where}, ${q.brief.dates}. They're waiting to hear from you.\n\nYou can do two things on your page, no account needed:\n\n  1. Message the captain to set up the deposit. You can send booking links and swap phone numbers there now.\n  2. Add the tee times, hotel and rides as you book them. They go straight to everyone on the trip.\n\n${foodLine(q.brief)}${await companyLink(q)}\n\n${process.env.INBOUND_DOMAIN ? "Or just reply to this email with the confirmation and we'll add it for you. " : ""}I'm staying on this one until they're home, so reply to me if anything comes up.\n\n${q.offer?.fee ? `You told us your referral fee is ${q.offer.fee}%. I'll check in about that after their trip.` : "Before they pay a deposit, can you confirm the referral fee you pay and when it goes out?"}\n\nThanks for coming through for them,\nCorey\nTour It` });
    return;
  }
  if (b.action !== "send" && b.action !== "link") throw new ApiError(400, "Bad request.");
  if (q.status !== "DRAFT" && q.status !== "SENT") throw new ApiError(409, "They already answered.");
  if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so there's nothing to quote.");
  if (b.action === "send" && !q.partner.email) throw new ApiError(409, `Add an email for ${q.partner.name} first, or copy the link and use their contact form.`);
  if (b.action === "send") { await mailIt(q); return; }
  const url = await companyLink(q);
  ok(await db().from("GroupTripQuote").update({ replyCode: q.replyCode ?? newCode(), status: "SENT", sentAt: now(), updatedAt: now() }).eq("id", id));
  return { text: draft(q, url, true).text };
}
