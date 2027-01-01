import "server-only";
import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Look } from "./emailLook";
import { send, trySend } from "./mail";
import { SITE, cleanEmail } from "./quotes";
import { tripPhoto } from "./photos";
import { ApiError, accountEmail, type GolferRow, type TripRow } from "./server";
import { OptedOut, cleanPhone, sendText, textsReady } from "./text";
import type { Reach, TripUpdate } from "./types";

// Keeping the group posted. Each golfer signs themselves up, by text or email:
// a captain can't do it for them, since each person has to agree to texts.
// Phone numbers and emails never leave the server, not even for the captain.

const db = () => createAdminClient(), now = () => new Date().toISOString();
function ok<T>(r: { data: T; error: { message: string } | null }): T { if (r.error) throw new Error(r.error.message); return r.data; }
const MAX_TRIES = 5, MAX_A_DAY = 10, LONG = 280;
export type TripBits = Pick<TripRow, "id" | "slug" | "name">;

/** Typed-in links don't go out in our texts. It keeps spam off our number, and we add the trip link ourselves. */
const hasLink = (s: string) => /https?:|www\.|\b[a-z0-9-]+\.(?:com|net|org|co|io|me|info|biz|xyz|link|ly|app|site|shop|top|uk|gg)\b/i.test(s);
const nameOf = (t: TripBits) => (hasLink(t.name) ? "Your golf trip" : t.name);

export const reachView = (g: GolferRow | null | undefined): Reach | null =>
  !g?.reachBy ? null : g.reachBy === "text" && g.phone ? { by: "text", to: g.phone.slice(-4) } : g.email ? { by: "email", to: g.email } : null;

export async function recentUpdates(tripId: string): Promise<TripUpdate[]> {
  const rows = ok(await db().from("GroupTripUpdate").select("id,text,sent,createdAt").eq("tripId", tripId).eq("kind", "CAPTAIN").order("createdAt", { ascending: false }).limit(5)) as { id: string; text: string; sent: number; createdAt: string }[];
  return rows.map((r) => ({ id: r.id, text: r.text, sent: r.sent, at: r.createdAt }));
}

const forget = (id: string) => db().from("GroupTripGolfer").update({ phone: null, email: null, reachBy: null, reachOkAt: null }).eq("id", id);

/** The trip's own photo and name, so an email feels like their trip. Places we don't have a photo of get our green. */
async function lookOf(t: { id: string }, title?: string) {
  const trip = ok(await db().from("GroupTrip").select("name,pickedOptionId").eq("id", t.id).maybeSingle()) as { name: string; pickedOptionId: string | null } | null;
  const o = trip?.pickedOptionId ? ok(await db().from("GroupTripOption").select("destSlug,courses").eq("id", trip.pickedOptionId).maybeSingle()) as { destSlug: string; courses: { id: string; name: string; rank: number | null }[] } | null : null;
  return { title, over: trip ? nameOf({ ...trip, id: t.id, slug: "" }) : undefined, photo: o ? tripPhoto(o.destSlug, o.courses)?.path ?? null : null, why: "You're getting this because you're on this golf trip." };
}

/** One message to one golfer, the way they asked for. `more` only goes in emails, where there's room. */
async function reach(g: Pick<GolferRow, "id" | "reachBy" | "phone" | "email">, text: string, link: string, subject: string, more?: string, look?: Look) {
  try {
    if (g.reachBy === "text" && g.phone) await sendText(g.phone, `Tour It: ${text} ${link} Reply STOP to end.`);
    else if (g.reachBy === "email" && g.email) await send({ to: g.email, subject, look, text: `${text}\n\n${more ? `${more}\n\n` : ""}${link}\n\nDon't want these? Turn them off on that same page.\n\nCorey\nTour It` });
    else return false;
    return true;
  } catch (e) {
    if (e instanceof OptedOut) await forget(g.id);
    else console.error("[group-trips] update didn't go out", e instanceof Error ? e.message : e);
    return false;
  }
}

/** True the first time only. For heads-ups that shouldn't repeat. */
export async function once(tripId: string, key: string) {
  const { error } = await db().from("GroupTripUpdate").insert({ id: randomUUID(), tripId, kind: "AUTO", text: "", key });
  if (error && error.code !== "23505") throw new Error(error.message);
  return !error;
}

/** To everyone who signed up. The same `key` never goes out twice. */
export async function tellGroup(t: TripBits, u: { kind: "CAPTAIN" | "AUTO"; text: string; more?: string; key?: string; subject: string; who?: (g: GolferRow) => boolean }) {
  const id = randomUUID();
  const { error } = await db().from("GroupTripUpdate").insert({ id, tripId: t.id, kind: u.kind, text: u.text, key: u.key ?? null });
  if (error) { if (error.code === "23505") return 0; throw new Error(error.message); }
  const golfers = (ok(await db().from("GroupTripGolfer").select("*").eq("tripId", t.id).not("reachBy", "is", null)) as GolferRow[]).filter(u.who ?? (() => true));
  const look = golfers.some((g) => g.reachBy === "email") ? await lookOf(t, u.subject) : undefined;
  // A text needs the trip's name to make sense. An email already has it at the top.
  const went = await Promise.all(golfers.map((g) => reach(g, g.reachBy === "text" ? `${nameOf(t)}: ${u.text}` : u.text, `${SITE()}/t/${t.slug}`, u.subject, u.more, look)));
  const sent = went.filter(Boolean).length;
  if (golfers.length) ok(await db().from("GroupTripUpdate").update({ sent, failed: golfers.length - sent }).eq("id", id));
  return sent;
}
/** For updates that go out because of something else. They can't break the thing that set them off. */
export const autoTell = (t: TripBits, u: { text: string; more?: string; key: string; subject: string; who?: (g: GolferRow) => boolean }) =>
  tellGroup(t, { ...u, kind: "AUTO" }).catch((e) => { console.error("[group-trips] auto update failed", e instanceof Error ? e.message : e); return 0; });
export const notCaptain = (g: GolferRow) => !g.isCaptain;

/** Captain news: a text if they signed up for texts, otherwise the email they gave us. */
export async function tellCaptain(t: { id: string; slug: string; contactEmail: string | null }, m: { short: string; subject: string; text: string }) {
  const g = ok(await db().from("GroupTripGolfer").select("*").eq("tripId", t.id).eq("isCaptain", true).limit(1).maybeSingle()) as GolferRow | null;
  if (g?.reachBy === "text" && g.phone && (await reach(g, m.short, `${SITE()}/plan/${t.slug}`, m.subject))) return true;
  // Nobody gave us an email? If the trip is on their Tour It account, we still know where to find them.
  const to = t.contactEmail ?? (g?.reachBy === "email" ? g.email : null) ?? await accountEmail(((await db().from("GroupTrip").select("captainUserId").eq("id", t.id).maybeSingle()).data as { captainUserId: string | null } | null)?.captainUserId);
  if (!to) return false;
  await trySend({ to, subject: m.subject, text: m.text, look: await lookOf(t, m.subject) });
  return true;
}

/** The first email a captain gets. `link` opens the trip. No typed-in words, so nobody can use it to send their own message. */
export const welcomeCaptain = (to: string, slug: string, link: string) => send({
  to, subject: "Your golf trip is saved", look: { title: "You're the captain", over: "Welcome to Tour It", why: "You started a golf trip on Tour It." },
  text: [
    `Tour It gets golf trips out of the group chat and onto the first tee, and yours is saved. ${link.includes("#key=") ? "This link opens it on any phone or computer, so keep it to yourself." : "Open it from any phone or computer. Just sign in to Tour It."}`, link, "Here's how it goes:",
    "1. Send the group link to your group chat. Nobody needs an account.\n2. Everyone says which dates work and ranks the trips.\n3. You lock in the winner, and we ask golf travel companies to compete on price.\n4. Flights, tee times and the day by day all land on one page.",
    `This is your group link, the one for the group chat:\n${SITE()}/t/${slug}`, "Stuck on anything? Reply to this email. It comes straight to me.", "Corey\nTour It",
  ].join("\n\n"),
});

/** The first email a golfer gets. Most have never heard of us, so it says who we are before it asks for anything. */
const welcomeGolfer = (link: string, picked: boolean) => [
  "Your group is planning a golf trip on Tour It, and now you're in the loop. We get golf trips out of the group chat and onto the first tee.", link,
  "We look after the whole trip, before you go and while you're there:",
  "1. Find the trip. Courses that fit your group, a ballpark price, and a vote so everyone gets a say.\n2. Get you a better price. Golf travel companies compete for your group, so you're not stuck with the first quote.\n3. Coordinate all of it. Tee times, where you're staying, rides, flights and who owes who, on one page.\n4. Help while you're away. Need a dinner spot, a rainy day plan or one more round? Reply to any of our emails and we'll find you some ideas.",
  picked ? "Your trip is already picked, so have a look at the plan. Once you book your flights, add them so everyone knows when you land." : "All we need from you is which dates work and which trips you like best. It takes about a minute.",
  "If your group books with a company we found, they may pay us a referral fee.",
  "We'll only email when there's something worth knowing. If this wasn't you, turn these off on your trip page, or just reply and tell us.", "Corey\nTour It",
].join("\n\n");

/** What the captain typed, to everyone but the captain. */
export async function captainUpdate(t: TripRow, raw: unknown) {
  const text = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim() : "";
  if (!text) throw new ApiError(400, "Type your update first.");
  if (text.length > LONG) throw new ApiError(400, `Keep it under ${LONG} characters.`);
  if (hasLink(text)) throw new ApiError(400, "Leave links out. We add your trip link at the end.");
  const day = new Date(Date.now() - 864e5).toISOString();
  if ((ok(await db().from("GroupTripUpdate").select("id").eq("tripId", t.id).eq("kind", "CAPTAIN").gte("createdAt", day)) as unknown[]).length >= MAX_A_DAY) throw new ApiError(429, "That's 10 updates today. Give their phones a rest and try tomorrow.");
  await tellGroup(t, { kind: "CAPTAIN", text, subject: "An update on your golf trip", who: notCaptain });
}

/** A golfer signing up, switching, or turning it off. */
export async function setReach(t: TripBits & Pick<TripRow, "status">, g: GolferRow, b: Record<string, unknown>) {
  if (b.by === "off") { ok(await forget(g.id)); return; }
  const text = b.by === "text", phone = text ? cleanPhone(b.to) : null, email = b.by === "email" ? cleanEmail(b.to) : null;
  if (text && !textsReady()) throw new ApiError(409, "Texts aren't on yet. Use your email for now.");
  if (text && !phone) throw new ApiError(400, "Check that number. We can text US and Canadian phones. Anywhere else, use your email.");
  if (!text && !email) throw new ApiError(400, "Check that email address.");
  if (b.agree !== true) throw new ApiError(400, text ? "Tick the box so we know it's okay to text you." : "Tick the box so we know it's okay to email you.");
  if (text ? g.reachBy === "text" && g.phone === phone : g.reachBy === "email" && g.email === email) return;
  if ((g.reachTries ?? 0) >= MAX_TRIES) throw new ApiError(429, "That's been changed a few times already. Email corey@touritgolf.com and we'll fix it.");
  ok(await db().from("GroupTripGolfer").update({ phone, email, reachBy: text ? "text" : "email", reachOkAt: now(), reachTries: (g.reachTries ?? 0) + 1, updatedAt: now() }).eq("id", g.id));
  // Only our own words here, so nobody can use a sign-up to send their message to a stranger.
  const link = `${SITE()}/t/${t.slug}`;
  try {
    if (phone) await sendText(phone, `Tour It: You're signed up for updates on your golf trip. A few texts per trip. Msg and data rates may apply. Reply STOP to end, HELP for help. ${link}`);
    else await send({ to: email!, subject: "You're on the golf trip", look: { title: "You're on the trip", over: "Welcome to Tour It", why: "You signed up for updates on a golf trip." }, text: welcomeGolfer(link, t.status === "LOCKED") });
  } catch (e) {
    ok(await forget(g.id));
    if (e instanceof OptedOut) throw new ApiError(409, "That number opted out of our texts before. Text START to the number that texted you, then try again. Or use your email.");
    console.error("[group-trips] welcome didn't go out", e instanceof Error ? e.message : e);
    throw new ApiError(502, text ? "We couldn't text that number. Check it, or use your email." : "We couldn't email that address. Check it and try again.");
  }
}

/** Someone texted our number back. */
export async function textCameIn(from: string, said: string) {
  const phone = cleanPhone(from);
  if (!phone) return null;
  const rows = ok(await db().from("GroupTripGolfer").select("id,name,trip:GroupTrip(name,slug)").eq("phone", phone).order("reachOkAt", { ascending: false })) as unknown as { id: string; name: string; trip: { name: string; slug: string } }[];
  if (/^\s*(stop|stopall|unsubscribe|cancel|end|quit|revoke|optout)\s*[.!]?\s*$/i.test(said)) {
    ok(await db().from("GroupTripGolfer").update({ phone: null, reachBy: null, reachOkAt: null }).eq("phone", phone));
    return null; // Twilio sends the goodbye.
  }
  if (/^\s*(start|unstop|yes|help|info)\s*[.!]?\s*$/i.test(said)) return null; // Twilio answers these too.
  return rows[0] ?? { id: "", name: "Someone we don't know", trip: null };
}
