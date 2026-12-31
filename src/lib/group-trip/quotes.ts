import "server-only";
import { randomBytes, createHash, randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { DESTINATIONS } from "./allDestinations";
import { near25, nightsBetween, span } from "./format";
import { send, tellOwner, trySend } from "./mail";
import { ApiError, cleanDate, cleanName, type OptionRow, type TripRow } from "./server";
import type { CostLine, Offer, QuoteView, TripCourse } from "./types";

// Rickie, the quotes agent. A captain asks once, we line up a request for each
// company that covers the area, Corey sends them, and each company answers the
// same short form from a private link. No company sees a name, an email or a
// budget. The captain's email only goes to the one they pick.

const db = () => createAdminClient();
const now = () => new Date().toISOString();
const sha = (s: string) => createHash("sha256").update(s).digest("hex");
function ok<T>(r: { data: T; error: { message: string } | null }): T { if (r.error) throw new Error(r.error.message); return r.data; }
export const SITE = () => (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : "") || process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "https://www.touritgolf.com";

export const KINDS: CostLine["kind"][] = ["golf", "stay", "food", "around"];
export const EXTRAS = ["Taxes and fees", "Carts", "Airport transfers", "Breakfast", "One free golfer", "Replays"];

export type Brief = {
  where: string; area: string; dates: string; start: string; end: string; nights: number; golfers: number; rounds: number;
  courses: string[]; wants: { label: string; value: string }[]; note: string | null;
};
export type Partner = { id: string; name: string; kind: string; areas: string[]; email: string | null; phone: string | null; contactUrl: string | null; status: string; notes: string | null; sourceUrl: string | null; checkedAt: string | null };
export type QuoteRow = {
  id: string; tripId: string; optionId: string; partnerId: string; status: "DRAFT" | "SENT" | "QUOTED" | "PASSED" | "CHOSEN" | "SKIPPED";
  brief: Brief; sentAt: string | null; openedAt: string | null; respondedAt: string | null; offer: Offer | null; createdAt: string;
};

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i;
export const cleanEmail = (v: unknown) => (typeof v === "string" && v.length < 200 && EMAIL.test(v.trim()) ? v.trim() : null);

/** Which companies cover a place. Better local ones first, then anyone who does the whole country. */
export async function partnersFor(state: string, abroad: boolean) {
  const all = ok(await db().from("TripPartner").select("*").neq("status", "PAUSED").neq("kind", "AFFILIATE").order("name")) as Partner[];
  const s = state.split("-")[0];
  return all.filter((p) => p.areas.includes(s) || (!abroad && p.areas.includes("US"))).sort((a, b) => +b.areas.includes(s) - +a.areas.includes(s));
}

/** Everything a company needs to price it, and nothing about who's going. */
function briefFor(t: TripRow, o: OptionRow, golfers: number): Brief {
  const d = DESTINATIONS.find((x) => x.slug === o.destSlug);
  const list = (k: string) => (Array.isArray(t.answers[k]) ? (t.answers[k] as string[]).join(", ") : "");
  const wants = [["Lodging", "stay"], ["Rooms", "share"], ["Getting around", "car"], ["Walk or ride", "walk"], ["Tee times", "tee"], ["Skill level", "level"], ["Dates", "flex"], ["Deal breakers", "no"]]
    .map(([label, k]) => ({ label, value: list(k) })).filter((x) => x.value);
  return {
    where: o.destName, area: d ? `${d.area}, ${d.abroad?.country ?? d.state.slice(0, 2)}` : o.destName, dates: span(o.startDate, o.endDate), start: o.startDate, end: o.endDate,
    nights: nightsBetween(o.startDate, o.endDate), golfers, rounds: typeof t.answers.rounds === "number" ? t.answers.rounds : 3,
    courses: o.courses.map((c: TripCourse) => c.name), wants, note: t.quoteNote,
  };
}

/** False once they've locked in again after asking. */
const stillAsked = (t: TripRow) => !!t.quotesAskedAt && (!t.lockedAt || t.quotesAskedAt >= t.lockedAt);

/** The captain's one tap. Lines up a draft for every company that fits. Nothing is sent from here. */
export async function askForQuotes(t: TripRow, b: Record<string, unknown>) {
  if (t.status !== "LOCKED" || !t.pickedOptionId) throw new ApiError(409, "Lock in a trip first, then we can get quotes on it.");
  const email = cleanEmail(b.email);
  if (!email) throw new ApiError(400, "Check that email address.");
  if (b.agree !== true) throw new ApiError(400, "Tick the box so we can share the trip details.");
  const note = typeof b.note === "string" ? b.note.replace(/\s+/g, " ").trim().slice(0, 600) || null : null;
  const o = ok(await db().from("GroupTripOption").select("*").eq("id", t.pickedOptionId).maybeSingle()) as OptionRow | null;
  if (!o) throw new ApiError(404, "We can't find that trip. Refresh and try again.");
  if (!o.startDate) throw new ApiError(409, "Companies need dates to give you a price. Reopen the vote and add some.");
  const count = ok(await db().from("GroupTripGolfer").select("id").eq("tripId", t.id)) as { id: string }[];
  const have = ok(await db().from("GroupTripQuote").select("partnerId").eq("tripId", t.id).eq("optionId", o.id)) as { partnerId: string }[];
  const d = DESTINATIONS.find((x) => x.slug === o.destSlug);
  const fits = (await partnersFor(d?.state ?? "", !!d?.abroad)).filter((p) => !have.some((h) => h.partnerId === p.id));

  ok(await db().from("GroupTrip").update({ contactEmail: email, quoteNote: note, bookBy: "company", quotesAskedAt: stillAsked(t) ? t.quotesAskedAt : now(), updatedAt: now() }).eq("id", t.id));
  const brief = briefFor({ ...t, quoteNote: note }, o, count.length);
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
  const there = Math.max(0, o.avgCost - o.baseCost);
  const list = rows.map((q): QuoteView => {
    const c = q.offer ? compare(q.offer, o.costs, there) : null;
    return { id: q.id, company: q.partner.name, status: q.status === "DRAFT" || q.status === "SKIPPED" ? "ASKING" : q.status, offer: q.offer, allIn: c?.allIn ?? null, missing: c?.missing ?? [] };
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
  await tellOwner(`${won[0].partner.name} won ${won[0].brief.where}`, `The captain picked ${won[0].partner.name} for ${won[0].brief.golfers} golfers, ${won[0].brief.dates}.\nTheir quote page now shows the captain's email. Send them the news here:\n${SITE()}/admin/quotes`);
}

// ── The company's side ───────────────────────────────────────────────────────

type Full = QuoteRow & { partner: Partner; trip: { status: string; pickedOptionId: string | null; contactEmail: string | null; slug: string } };
const FULL = "*,partner:TripPartner(*),trip:GroupTrip(status,pickedOptionId,contactEmail,slug)";

export async function byToken(token: string): Promise<Full> {
  const q = /^[\w-]{20,60}$/.test(token) ? (ok(await db().from("GroupTripQuote").select(FULL).eq("tokenHash", sha(token)).maybeSingle()) as Full | null) : null;
  if (!q || q.status === "SKIPPED") throw new ApiError(404, "We can't find that request. Check the link in the email.");
  return q;
}
const isOpen = (q: Full) => q.trip.status === "LOCKED" && q.trip.pickedOptionId === q.optionId;

export function companyView(q: Full) {
  return {
    company: q.partner.name, brief: q.brief, offer: q.offer, extras: EXTRAS,
    state: q.status === "CHOSEN" ? "won" as const : !isOpen(q) ? "closed" as const : q.status === "PASSED" ? "passed" as const : q.offer ? "quoted" as const : "open" as const,
    // Only the company they picked ever gets this.
    captainEmail: q.status === "CHOSEN" ? q.trip.contactEmail : null,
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
  return { price, includes, extras: EXTRAS.filter((x) => has(b.extras).includes(x)), note: typeof b.note === "string" ? b.note.trim().slice(0, 900) : "", goodUntil: cleanDate(b.goodUntil), deposit: money(b.deposit, 50_000), link, contact };
}

export async function answer(token: string, b: Record<string, unknown>) {
  const q = await byToken(token);
  if (q.status === "CHOSEN") throw new ApiError(409, "They already picked you, so this one's set.");
  if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so the request is closed.");
  const pass = b.pass === true, offer = pass ? null : cleanOffer(b);
  ok(await db().from("GroupTripQuote").update({ status: pass ? "PASSED" : "QUOTED", offer, respondedAt: now(), updatedAt: now() }).eq("id", q.id).neq("status", "CHOSEN"));
  if (!pass && !q.offer && q.trip.contactEmail) await trySend({
    to: q.trip.contactEmail, subject: `${q.partner.name} sent a quote for ${q.brief.where}`,
    text: `Good news, ${q.partner.name} came back with a price for your ${q.brief.where} trip.\n\nOpen your trip on the phone or computer you planned it on to see it next to the others:\n${SITE()}/plan/${q.trip.slug}\n\nThey don't have your name or email. We only share your email if you pick them.\n\nCorey\nTour It`,
  });
  return byToken(token);
}
export const opened = async (q: Full) => { if (!q.openedAt) await db().from("GroupTripQuote").update({ openedAt: now() }).eq("id", q.id); };

// ── Corey's side ─────────────────────────────────────────────────────────────

/** The email a company gets. `link` is filled in when it's sent. */
export function draft(q: { brief: Brief; partner: { name: string } }, link = "[their private link]") {
  const b = q.brief;
  return {
    subject: `${b.golfers} golfers, ${b.where}, ${b.dates}: can you quote it?`,
    text: `Hi ${q.partner.name} team,\n\nI run Tour It, where golf groups plan and vote on trips. A group of ${b.golfers} just voted on ${b.where} and wants a real price, so I'd love for you to have a shot at it.\n\nDates: ${b.dates}, ${b.end.slice(0, 4)} (${b.nights} nights)\nGolf: ${b.rounds} rounds\nCourses they picked:${b.courses.map((c) => `\n  * ${c}`).join("")}${b.wants.map((w) => `\n${w.label}: ${w.value}`).join("")}${b.note ? `\nFrom the captain: ${b.note}` : ""}\n\nYou can send a price here in a couple of minutes, no account needed:\n${link}\n\nThe captain sees every offer side by side, priced the same way. If you can do better with different courses or rooms, put that in the notes. If it's not a fit, there's a button to pass and I won't chase you.\n\nThanks for taking a look,\nCorey\nTour It, touritgolf.com`,
  };
}

export async function adminList() {
  const [quotes, partners] = await Promise.all([
    db().from("GroupTripQuote").select(FULL).order("createdAt", { ascending: false }).limit(300),
    db().from("TripPartner").select("*").order("name"),
  ]);
  return {
    quotes: (ok(quotes) as Full[]).map((q) => ({
      id: q.id, tripId: q.tripId, status: q.status, brief: q.brief, offer: q.offer, sentAt: q.sentAt, openedAt: q.openedAt, respondedAt: q.respondedAt, createdAt: q.createdAt,
      closed: !isOpen(q), partner: { id: q.partner.id, name: q.partner.name, email: q.partner.email, phone: q.partner.phone, contactUrl: q.partner.contactUrl }, mail: draft(q),
    })),
    partners: ok(partners) as Partner[],
  };
}

export async function adminAct(b: Record<string, unknown>) {
  const id = typeof b.id === "string" ? b.id : "";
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
    if (q.status !== "CHOSEN" || !q.partner.email || !q.trip.contactEmail) throw new ApiError(409, "Nothing to send on that one.");
    await send({ to: q.partner.email, subject: `You got it: ${q.brief.golfers} golfers, ${q.brief.where}`, text: `Hi ${q.partner.name} team,\n\nGood news, the group picked your offer for ${q.brief.where}, ${q.brief.dates}. They're waiting to hear from you.\n\nThe captain is at ${q.trip.contactEmail}. They know you'll be in touch about the deposit and tee times.\n\nThanks for coming through for them,\nCorey\nTour It` });
    return;
  }
  if (b.action !== "send" && b.action !== "link") throw new ApiError(400, "Bad request.");
  if (q.status !== "DRAFT" && q.status !== "SENT") throw new ApiError(409, "They already answered.");
  if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so there's nothing to quote.");
  if (b.action === "send" && !q.partner.email) throw new ApiError(409, `Add an email for ${q.partner.name} first, or copy the link and use their contact form.`);
  const token = randomBytes(24).toString("base64url"), url = `${SITE()}/q/${token}`;
  ok(await db().from("GroupTripQuote").update({ tokenHash: sha(token), status: "SENT", sentAt: now(), updatedAt: now() }).eq("id", id));
  if (b.action === "link") return { text: draft(q, url).text };
  try { await send({ to: q.partner.email!, ...draft(q, url) }); }
  catch (e) {
    ok(await db().from("GroupTripQuote").update({ status: q.status, sentAt: q.sentAt }).eq("id", id));
    throw new ApiError(502, `That didn't send: ${e instanceof Error ? e.message : "try again"}`);
  }
}
