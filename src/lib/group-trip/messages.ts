import "server-only";
import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { send, tellOwner } from "./mail";
import { SITE, companyLink, fullQuote, isOpen, notATest, saveOffer, savePass, type Full } from "./quotes";
import { companyMailed } from "./companyBooks";
import { newest, readReply } from "./rickie";
import { ApiError, type TripRow } from "./server";
import type { ReplyRead, Talk } from "./types";
import { tellCaptain as reachCaptain } from "./updates";

// The conversation between a captain and a company, with us in the middle.
// COMPANY and CAPTAIN messages show on both sides right away. EMAIL is a raw
// reply from a company: only Corey sees it until he approves what goes on.
// Emails to a company always wait for Corey.

const db = () => createAdminClient(), now = () => new Date().toISOString();
function ok<T>(r: { data: T; error: { message: string } | null }): T { if (r.error) throw new Error(r.error.message); return r.data; }
export type MessageRow = { id: string; quoteId: string; kind: "COMPANY" | "CAPTAIN" | "EMAIL"; text: string; status: "NEW" | "DONE" | "DROPPED"; read: ReplyRead | null; createdAt: string };
const MAX = 40, LONG = 1500;

/** Until a company is picked, nobody gets a way around us. After that, they can swap whatever they need. */
export const hideContacts = (s: string) => s
  .replace(/[^\s@<>()"',;:]+\s?(?:@|\(at\)|\[at\])\s?[^\s@<>()"',;:]+\.[a-z]{2,}/gi, "[hidden until you pick]")
  .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "[hidden until you pick]")
  .replace(/(?:\+|\b00)?\(?\d[\d\s().-]{7,}\d/g, (m) => (m.replace(/\D/g, "").length >= 9 && !/^\d{4}-\d{2}-\d{2}/.test(m) ? "[hidden until you pick]" : m));
const clean = (v: unknown) => (typeof v === "string" ? v.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, LONG) : "");

export async function threads(quoteIds: string[]) {
  const out = new Map<string, MessageRow[]>();
  if (!quoteIds.length) return out;
  const rows = ok(await db().from("GroupTripMessage").select("id,quoteId,kind,text,status,read,createdAt").in("quoteId", quoteIds).order("createdAt")) as MessageRow[];
  for (const r of rows) out.set(r.quoteId, [...(out.get(r.quoteId) ?? []), r]);
  return out;
}
/** One side's view. `me` is whose screen it is. */
export const talk = (rows: MessageRow[] | undefined, me: "COMPANY" | "CAPTAIN", picked: boolean): Talk[] =>
  (rows ?? []).filter((r) => r.kind !== "EMAIL").map((r) => ({ id: r.id, mine: r.kind === me, text: picked || r.kind === me ? r.text : hideContacts(r.text), at: r.createdAt }));

async function add(quoteId: string, kind: MessageRow["kind"], text: string, status: MessageRow["status"], extra: object = {}) {
  const have = ok(await db().from("GroupTripMessage").select("id").eq("quoteId", quoteId).eq("kind", kind)) as unknown[];
  if (have.length >= MAX) throw new ApiError(409, "That's a lot of messages. Email corey@touritgolf.com and we'll sort it out.");
  const id = randomUUID();
  const { error } = await db().from("GroupTripMessage").insert({ id, quoteId, kind, text, status, ...extra });
  if (error) { if (error.code === "23505") return null; throw new Error(error.message); }
  return id;
}

const tellCaptain = (q: Full, text: string) => reachCaptain({ id: q.tripId, ...q.trip }, {
  short: `${q.partner.name} has a question or update about ${q.brief.where}. Read it and answer here:`, subject: `${q.partner.name} has a message about ${q.brief.where}`,
  text: `${q.partner.name} wrote to you about ${q.brief.where}:\n\n${q.status === "CHOSEN" ? text : hideContacts(text)}\n\nAnswer them on your trip page, not by replying to this email. Open it on the phone or computer you planned it on:\n${SITE()}/plan/${q.trip.slug}\n\nCorey\nTour It`,
});

/** From the company's private page. */
export async function companySays(q: Full, raw: unknown) {
  const text = clean(raw);
  if (!text) throw new ApiError(400, "Type your message first.");
  if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so the request is closed.");
  await add(q.id, "COMPANY", text, "DONE");
  await tellCaptain(q, text);
}

/** From the captain's trip page. The company sees it on their page. The email telling them waits for Corey. */
export async function captainSays(t: TripRow, quoteId: string, raw: unknown) {
  const text = clean(raw), q = await fullQuote(quoteId);
  if (!text) throw new ApiError(400, "Type your message first.");
  if (!q || q.tripId !== t.id || !isOpen(q) || q.status === "DRAFT" || q.status === "SKIPPED") throw new ApiError(409, "You can't message that company right now. Refresh to see the latest.");
  await add(q.id, "CAPTAIN", text, "NEW");
  await tellOwner(`Pass this on to ${q.partner.name}`, `The captain wrote to ${q.partner.name} about ${q.brief.where}:\n\n${text}\n\nSend it from Rickie's desk:\n${SITE()}/admin/quotes`);
}

// ── Email replies ───────────────────────────────────────────────────────────

/** A reply from a company, from the inbox or pasted in. Rickie reads it and it waits for Corey. */
export async function takeReply(q: Full, raw: string, emailId: string | null) {
  const text = raw.replace(/\r/g, "").trim().slice(0, 20_000);
  if (text.length < 2) throw new ApiError(400, "Paste what they wrote first.");
  if (q.status === "SKIPPED" || q.status === "DRAFT") throw new ApiError(409, "We never asked that company about this trip.");
  if (emailId && (ok(await db().from("GroupTripMessage").select("id").eq("emailId", emailId)) as unknown[]).length) return; // delivered twice
  const id = await add(q.id, "EMAIL", text, "NEW", { emailId });
  if (!id) return;
  // After they've won, a reply is often the confirmation itself.
  const added = await companyMailed(q, newest(text)).catch((e) => { console.error("[group-trips] couldn't add bookings from a reply", e instanceof Error ? e.message : e); return 0; });
  const read = await readReply(text, q.brief);
  ok(await db().from("GroupTripMessage").update({ read }).eq("id", id));
  if (emailId) await tellOwner(`${q.partner.name} replied about ${q.brief.where}`, `${added ? `We found ${added} ${added === 1 ? "booking" : "bookings"} in it and put ${added === 1 ? "it" : "them"} on the trip page. ` : ""}${read.kind === "quote" ? `Rickie read it as a quote${read.said ? `: ${read.said}` : ""}.` : read.kind === "question" ? "Rickie read it as a question for the group." : read.kind === "pass" ? "Rickie read it as a no thanks." : "Rickie isn't sure what this one is."} It's waiting for you to check:\n${SITE()}/admin/quotes\n\nWhat they wrote:\n\n${text.slice(0, 3000)}`);
}

export async function replyByCode(to: string[], from: string, text: string, emailId: string) {
  const code = to.map((x) => /quote-([a-z0-9]{16})@/i.exec(x)?.[1]?.toLowerCase()).find(Boolean);
  const row = code ? (ok(await db().from("GroupTripQuote").select("id").eq("replyCode", code).maybeSingle()) as { id: string } | null) : null;
  const q = row && await fullQuote(row.id);
  if (!q || q.status === "SKIPPED" || q.status === "DRAFT") { await tellOwner("An email came in that we couldn't match", `From: ${from.slice(0, 200)}\n\n${text.slice(0, 5000)}`); return; }
  await takeReply(q, text, emailId);
}

/** Corey's buttons for messages. */
export async function messageAct(b: Record<string, unknown>) {
  const id = typeof b.id === "string" ? b.id : "";
  if (b.action === "paste") {
    const q = await fullQuote(id);
    if (!q) throw new ApiError(404, "We can't find that quote.");
    await takeReply(q, typeof b.text === "string" ? b.text : "", null);
    return;
  }
  const m = ok(await db().from("GroupTripMessage").select("id,quoteId,kind,text,status,read,createdAt").eq("id", id).maybeSingle()) as MessageRow | null, q = m && await fullQuote(m.quoteId);
  if (!m || !q) throw new ApiError(404, "We can't find that message.");
  if (m.status !== "NEW") throw new ApiError(409, "You already dealt with that one.");
  // Claim it first, so two taps can't email anyone twice. Give it back if the next step fails.
  const claimed = ok(await db().from("GroupTripMessage").update({ status: b.action === "drop" ? "DROPPED" : "DONE", doneAt: now() }).eq("id", id).eq("status", "NEW").select("id")) as unknown[];
  if (!claimed.length) throw new ApiError(409, "You already dealt with that one.");
  try {
    if (b.action === "drop") return;
    if (b.action === "relay" && m.kind === "CAPTAIN") {
      if (!q.partner.email) throw new ApiError(409, `Add an email for ${q.partner.name} first.`);
      if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so there's nothing to pass on.");
      notATest(q);
      await send({ to: q.partner.email, replyCode: q.replyCode, subject: `A message from the group: ${q.brief.where}, ${q.brief.dates}`, text: `Hi ${q.partner.name} team,\n\nThe captain of the ${q.brief.where} group wrote:\n\n${q.status === "CHOSEN" ? m.text : hideContacts(m.text)}\n\nYou can answer here, no account needed:\n${await companyLink(q)}\n\nThanks,\nCorey\nTour It` });
      return;
    }
    if (m.kind !== "EMAIL") throw new ApiError(400, "Bad request.");
    if (b.action === "useQuote") { await saveOffer(q, (b.offer ?? {}) as Record<string, unknown>); return; }
    if (b.action === "usePass") { await savePass(q); return; }
    if (b.action === "useQuestion") {
      const text = clean(b.text);
      if (!text) throw new ApiError(400, "Write the message first.");
      if (!isOpen(q)) throw new ApiError(409, "This group changed plans, so there's nobody to ask.");
      await add(q.id, "COMPANY", text, "DONE");
      await tellCaptain(q, text);
      return;
    }
    throw new ApiError(400, "Bad request.");
  } catch (e) {
    await db().from("GroupTripMessage").update({ status: "NEW", doneAt: null }).eq("id", id);
    throw e instanceof ApiError ? e : new ApiError(502, `That didn't go through: ${e instanceof Error ? e.message : "try again"}`);
  }
}
