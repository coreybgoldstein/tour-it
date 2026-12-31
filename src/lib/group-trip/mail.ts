import "server-only";
import { appendFile } from "fs/promises";
import { Resend } from "resend";

const OWNER = "corey@touritgolf.com";
export const live = () => process.env.VERCEL_ENV === "production";
export type Mail = { to: string; subject: string; text: string };

/**
 * Plain-text email from Tour It. Replies go to Corey. Anywhere but the live
 * site, every email goes to Corey instead, marked with who it was meant for,
 * so testing can never reach a company or a captain.
 */
export async function send(m: Mail) {
  const mail = live() ? m : { to: OWNER, subject: `[TEST, meant for ${m.to}] ${m.subject}`, text: m.text };
  if (process.env.MAIL_OUTBOX) { await appendFile(process.env.MAIL_OUTBOX, JSON.stringify(mail) + "\n"); return; }
  if (!process.env.RESEND_API_KEY) throw new Error("No email key on this server.");
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: "Corey at Tour It <trips@touritgolf.com>", replyTo: OWNER, ...mail });
  if (error) throw new Error(error.message);
}
/** For heads-ups that shouldn't break the thing that triggered them. */
export const trySend = (m: Mail) => send(m).catch((e) => console.error("[group-trips] email failed", e instanceof Error ? e.message : e));
export const tellOwner = (subject: string, text: string) => trySend({ to: OWNER, subject, text });
