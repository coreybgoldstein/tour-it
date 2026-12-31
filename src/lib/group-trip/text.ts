import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { live, send } from "./mail";

// Text messages, through Twilio. Anywhere but the live site a text goes to
// Corey as an email instead, so testing can never reach a golfer's phone.

const env = () => ({ sid: process.env.TWILIO_ACCOUNT_SID, token: process.env.TWILIO_AUTH_TOKEN, service: process.env.TWILIO_MESSAGING_SERVICE_SID });
/** Can we text people yet? On the live site, only once Twilio is set up. */
export const textsReady = () => !live() || !!(env().sid && env().token && env().service);

/** US and Canadian numbers, as +12125550144. */
export function cleanPhone(v: unknown) {
  if (typeof v !== "string" || v.length > 30) return null;
  const d = v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? `+1${d}` : null;
}
export const lastFour = (phone: string) => `(...) ...-${phone.slice(-4)}`;

/** This number texted STOP, so the carrier won't deliver to it. */
export class OptedOut extends Error {}

export async function sendText(to: string, text: string) {
  if (!live()) return send({ to: `text ${lastFour(to)}`, subject: "Text message", text });
  const { sid, token, service } = env();
  if (!sid || !token || !service) throw new Error("Texting isn't set up on this server.");
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST", signal: AbortSignal.timeout(15_000),
    headers: { Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: to, MessagingServiceSid: service, Body: text }),
  });
  if (res.ok) return;
  const e = (await res.json().catch(() => null)) as { code?: number; message?: string } | null;
  if (e?.code === 21610) throw new OptedOut();
  throw new Error(`Twilio ${res.status}: ${e?.code ?? ""} ${e?.message ?? ""}`);
}

/** Twilio signs the address it called plus every field, sorted by name. */
export function fromTwilio(url: string, fields: Record<string, string>, signature: string | null) {
  const { token } = env();
  if (!token || !signature) return false;
  const want = createHmac("sha1", token).update(url + Object.keys(fields).sort().map((k) => k + fields[k]).join("")).digest();
  const got = Buffer.from(signature, "base64");
  return got.length === want.length && timingSafeEqual(got, want);
}
