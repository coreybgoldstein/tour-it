import "server-only";
import { randomUUID } from "crypto";
import { Resend } from "resend";
import { clock, clocks } from "./booked";
import { putItems, readFound, saveFound, saveTravel } from "./bookedServer";
import { day } from "./format";
import { tellOwner, trySend } from "./mail";
import { replyByCode } from "./messages";
import { pickedOption } from "./planServer";
import { SITE } from "./quotes";
import { ApiError, db, loadGolfers, loadTrip, ok, type GolferRow, type TripRow } from "./server";
import type { Found, FoundTrip, InboxItem } from "./types";
import { tellCaptain } from "./updates";

// Every trip has its own email address. Someone forwards a confirmation, we
// read it, and it goes on the trip page. Flights go on for whoever they belong
// to. Hotels and tee times go straight on from the captain, and wait for the
// captain's okay from anyone else. The email itself is never saved here.

const MAX_A_DAY = 40;
type Row = { id: string; tripId: string; optionId: string; emailId: string; fromName: string; trusted: boolean; fromGolfer: string | null; found: Found | null; status: string };

export const tripAddress = (slug: string) => (process.env.INBOUND_DOMAIN ? `${slug}@${process.env.INBOUND_DOMAIN}` : null);
const bare = (s: string) => (/<([^>]+)>/.exec(s)?.[1] ?? s).trim().toLowerCase();
const nameOf = (from: string) => from.replace(/<[^>]*>/, "").replace(/["']/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
const ROBOT = /^(?:no-?_?reply|do-?not-?reply|mailer-daemon|postmaster|bounces?|notifications?|alerts?|confirmations?)\b|no-?reply/i;
const names = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

export async function inboxView(t: TripRow, optionId: string | null): Promise<InboxItem[]> {
  if (!optionId || t.status !== "LOCKED") return [];
  const rows = ok(await db().from("GroupTripInbox").select("id,fromName,found,status").eq("tripId", t.id).eq("optionId", optionId).in("status", ["NEW", "WAITING"]).order("createdAt")) as Row[];
  return rows.map((r) => ({ id: r.id, from: r.fromName, found: r.found }));
}

/** An email landed. It's either a company answering us or something for a trip. */
export async function mailCameIn(to: string[], from: string, text: string, emailId: string) {
  const domain = process.env.INBOUND_DOMAIN?.toLowerCase();
  const local = to.map(bare).filter((x) => domain && x.endsWith(`@${domain}`)).map((x) => x.slice(0, -domain!.length - 1));
  for (const slug of local) {
    if (/^quote-[a-z0-9]{16}$/.test(slug)) continue;
    const t = await loadTrip(slug).catch((e) => { if (e instanceof ApiError) return null; throw e; });
    if (t) { await forTrip(t, from, text, emailId); return; }
  }
  await replyByCode(to, from, text, emailId);
}

const line = (x: Found["items"][number]) => `${x.title}, ${day(x.day, { weekday: "short", month: "short", day: "numeric" })}${x.times.length ? `, ${clocks(x.times)}` : ""}`;
const legLine = (p: FoundTrip, who: string) => [
  p.in && `${who} lands ${day(p.in.day, { weekday: "long", month: "short", day: "numeric" })}${p.in.time ? ` at ${clock(p.in.time)}` : ""}${p.in.airport ? ` at ${p.in.airport}` : ""}${p.in.flight ? `, ${p.in.flight}` : ""}`,
  p.out && `${who} leaves ${day(p.out.day, { weekday: "long", month: "short", day: "numeric" })}${p.out.time ? ` at ${clock(p.out.time)}` : ""}${p.out.airport ? ` from ${p.out.airport}` : ""}${p.out.flight ? `, ${p.out.flight}` : ""}`,
].filter((x): x is string => !!x);

async function forTrip(t: TripRow, from: string, said: string, emailId: string) {
  if ((ok(await db().from("GroupTripInbox").select("id").eq("emailId", emailId)) as unknown[]).length) return; // delivered twice
  const email = bare(from), golfers = await loadGolfers(t.id), captain = golfers.find((g) => g.isCaptain);
  const g = golfers.find((x) => x.email?.toLowerCase() === email) ?? (t.contactEmail?.toLowerCase() === email ? captain : undefined);
  // Only ever our own words back, and never to a robot, so two inboxes can't get stuck talking to each other.
  const reply = (subject: string, text: string) => (ROBOT.test(email) ? undefined : trySend({ to: email, subject, text: `${text}\n\n${SITE()}/t/${t.slug}\n\nCorey\nTour It` }));
  if (t.status !== "LOCKED" || !t.pickedOptionId) { await reply("Hold on to that one", "This trip isn't locked in yet, so there's nowhere to put it. Forward it again once your captain picks the winner."); return; }
  const since = new Date(Date.now() - 864e5).toISOString();
  if ((ok(await db().from("GroupTripInbox").select("id").eq("tripId", t.id).gte("createdAt", since)) as unknown[]).length >= MAX_A_DAY) return;
  const row: Row = { id: randomUUID(), tripId: t.id, optionId: t.pickedOptionId, emailId, fromName: g?.name ?? (nameOf(from) || email.split("@")[0].slice(0, 40)), trusted: !!g?.isCaptain, fromGolfer: g?.id ?? null, found: null, status: "WAITING" };
  const { error } = await db().from("GroupTripInbox").insert(row);
  if (error) { if (error.code === "23505") return; throw new Error(error.message); }
  await file(t, row, said, golfers, reply);
}

/** Reads it and puts away whatever we're sure about. What's left waits for the captain. */
async function file(t: TripRow, row: Row, said: string, golfers: GolferRow[], reply: (subject: string, text: string) => unknown) {
  const o = await pickedOption(t), set = async (x: { status: string; found?: Found | null }) => ok(await db().from("GroupTripInbox").update(x).eq("id", row.id));
  let got: Found | null;
  try { got = o.startDate && said.trim().length >= 30 ? await readFound(t, o, said.trim(), golfers, row.fromName) : { items: [], people: [], check: [] }; }
  catch (e) {
    if (!(e instanceof ApiError)) throw e;
    await set({ status: "DROPPED" }); // out of reads for this trip
    await reply("We couldn't add that one", "This trip has had a lot of emails, so please add the rest by hand on the trip page.");
    return;
  }
  if (!got) { await tellOwner("A forwarded booking is waiting", `We couldn't read an email for ${t.name}, most likely because the AI credits ran out. It'll be tried again every day at noon, or when the captain taps Try again.`); return; }
  if (!got.items.length && !got.people.length) { await set({ status: "DROPPED" }); await reply("We couldn't find a booking in that", "We read it, but there's no tee time, place to stay, ride or flight in it. Forward the confirmation itself, or add it by hand here:"); return; }

  const done: string[] = [], left: Found = { items: [], people: [], check: got.check };
  // Hotels, tee times and rides. Only the captain's go straight on, and only when nothing's missing.
  const sure = row.trusted ? got.items.filter((x) => x.day) : [];
  left.items = got.items.filter((x) => !sure.includes(x));
  if (sure.length) { await putItems(t, o, sure, { addedBy: "email", quoteId: null }); done.push(...sure.map(line)); }
  // Flights. They go on for whoever's named, or whoever sent it. A stranger can't change plans that are already there.
  const have = new Set((ok(await db().from("GroupTripTravel").select("golferId").eq("tripId", t.id).eq("optionId", o.id)) as { golferId: string }[]).map((x) => x.golferId));
  for (const p of got.people) {
    const id = p.golferId ?? (got.people.length === 1 && !row.trusted ? row.fromGolfer : null), who = golfers.find((g) => g.id === id);
    if (!who || (have.has(who.id) && !row.trusted && row.fromGolfer !== who.id)) { left.people.push({ ...p, golferId: id }); continue; }
    try { await saveTravel(t, who.id, { in: p.in && { ...p.in, how: "fly" }, out: p.out && { ...p.out, how: "fly" } }, true); done.push(...legLine(p, who.name)); }
    catch (e) { if (!(e instanceof ApiError)) throw e; left.people.push({ ...p, golferId: id }); }
  }

  const wait = left.items.length + left.people.length;
  await set(wait ? { status: "NEW", found: left } : { status: "ADDED", found: null });
  const waiting = wait ? `${done.length ? "The rest is" : "It's"} waiting for ${row.trusted ? "you to check on your trip page" : "your captain to okay"}.` : "";
  await reply(done.length ? "It's on the trip page" : row.trusted ? "Take a quick look at this one" : "Got it, your captain will check it", [
    done.length ? `Here's what we added:\n\n${done.map((x) => `* ${x}`).join("\n")}` : "", waiting, got.check.length && row.trusted ? `Worth checking:\n\n${got.check.map((x) => `* ${x}`).join("\n")}` : "", done.length ? "If something's off, fix it here:" : "See the trip here:",
  ].filter(Boolean).join("\n\n"));
  if (wait && !row.trusted) {
    const what = names([left.items.length && "a booking", left.people.length && "a flight"].filter((x): x is string => !!x));
    await tellCaptain({ id: t.id, slug: t.slug, contactEmail: t.contactEmail }, {
      short: `Someone forwarded ${what} for your trip. Take a look and add it:`, subject: `${what.replace(/^./, (c) => c.toUpperCase())} for your trip needs a quick look`,
      text: `Someone forwarded ${what} for your trip. Check it and add it with one tap. Nobody in the group sees it until you do:\n${SITE()}/plan/${t.slug}\n\nCorey\nTour It`,
    });
  }
}

/** Ones we couldn't read the first time. Resend still has the email, so we never had to keep it. */
export async function retryInbox(tripId?: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  const q = db().from("GroupTripInbox").select("*").eq("status", "WAITING").order("createdAt").limit(10), rows = ok(await (tripId ? q.eq("tripId", tripId) : q)) as Row[];
  let n = 0;
  for (const row of rows) {
    const s = ok(await db().from("GroupTrip").select("slug").eq("id", row.tripId).maybeSingle()) as { slug: string } | null;
    if (!s) continue;
    const t = await loadTrip(s.slug);
    if (t.pickedOptionId !== row.optionId || t.status !== "LOCKED") continue;
    const { data } = await new Resend(key).emails.receiving.get(row.emailId);
    if (!data) { ok(await db().from("GroupTripInbox").update({ status: "DROPPED" }).eq("id", row.id)); continue; }
    await file(t, row, emailText(data), await loadGolfers(t.id), () => undefined);
    const after = ok(await db().from("GroupTripInbox").select("status").eq("id", row.id).single()) as { status: string };
    if (after.status === "WAITING") break; // still down, no point asking again
    n++;
  }
  return n;
}

/** The captain's buttons. */
export async function inboxAct(t: TripRow, b: Record<string, unknown>) {
  const id = typeof b.id === "string" ? b.id : "";
  if (b.op === "retry") { if (!(await retryInbox(t.id))) throw new ApiError(503, "We still can't read it. We'll keep trying, or you can add it by hand."); return; }
  const mine = () => db().from("GroupTripInbox").update({ status: b.op === "drop" ? "DROPPED" : "ADDED", found: null }).eq("id", id).eq("tripId", t.id).in("status", ["NEW", "WAITING"]).select("id");
  if (b.op !== "drop" && b.op !== "add") throw new ApiError(400, "Bad request.");
  if (b.op === "add") await saveFound(t, b, { addedBy: "email", quoteId: null });
  if (!(ok(await mine()) as unknown[]).length) throw new ApiError(409, "You already dealt with that one.");
}

/** Plain words out of an email, whichever way it was sent. */
export function emailText(d: { text?: string | null; html?: string | null }) {
  const plain = d.text?.trim();
  if (plain) return plain;
  const ENT: Record<string, string> = { nbsp: " ", pound: "£", euro: "€", amp: "&", quot: '"', apos: "'", ndash: "-", mdash: "-", rarr: "to" };
  return (d.html ?? "").replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, "").replace(/<\/t[dh]>/gi, " ").replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&#(\d{1,6});/g, (_, n) => String.fromCodePoint(Math.min(+n, 0x10ffff))).replace(/&([a-z]+);/gi, (m, k) => ENT[k.toLowerCase()] ?? m).replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}
