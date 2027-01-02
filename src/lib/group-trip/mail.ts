import "server-only";
import { appendFile } from "fs/promises";
import { Resend } from "resend";
import { dress, type Look } from "./emailLook";

const OWNER = "corey@touritgolf.com";
export const live = () => process.env.VERCEL_ENV === "production";
export type Mail = { to: string; subject: string; text: string; /** Replies to this one go to Rickie, with a copy to Corey. */ replyCode?: string | null;
  /** How it looks. Companies and Corey get plain text, like a normal email from a person. */ look?: Look; plain?: boolean };

/**
 * Email from Tour It. Replies go to Corey. Anywhere but the live
 * site, every email goes to Corey instead, marked with who it was meant for,
 * so testing can never reach a company or a captain.
 */
export async function send({ replyCode, look, plain, ...m }: Mail) {
  const html = plain || replyCode ? {} : { html: dress(m.subject, m.text, look) };
  const mail = { ...(live() ? m : { to: OWNER, subject: `[TEST, meant for ${m.to}] ${m.subject}`, text: m.text }), ...html };
  // INBOUND_DOMAIN is where Resend catches replies. Until it's set, they just go to Corey.
  const replyTo = replyCode && process.env.INBOUND_DOMAIN ? [`quote-${replyCode}@${process.env.INBOUND_DOMAIN}`, OWNER] : OWNER;
  if (process.env.MAIL_OUTBOX) { await appendFile(process.env.MAIL_OUTBOX, JSON.stringify({ ...mail, replyTo }) + "\n"); return; }
  if (!process.env.RESEND_API_KEY) throw new Error("No email key on this server.");
  const resend = new Resend(process.env.RESEND_API_KEY);
  // Resend takes 10 a second, and a big group goes out all at once. Anyone it turns away gets another try.
  for (let go = 1; ; go++) {
    const { error } = await resend.emails.send({ from: "Corey at Tour It <trips@touritgolf.com>", replyTo, ...mail });
    if (!error) return;
    if (error.name !== "rate_limit_exceeded" || go >= 6) throw new Error(error.message);
    await new Promise((r) => setTimeout(r, 1000 * go + Math.random() * 900));
  }
}
/** For heads-ups that shouldn't break the thing that triggered them. */
export const trySend = (m: Mail) => send(m).catch((e) => console.error("[group-trips] email failed", e instanceof Error ? e.message : e));
export const tellOwner = (subject: string, text: string) => trySend({ to: OWNER, subject, text, plain: true });
