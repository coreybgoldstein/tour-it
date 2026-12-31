import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { replyByCode } from "@/lib/group-trip/messages";
import { ApiError } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** A company hit reply. Resend tells us here, we fetch the email, and Rickie reads it. */
export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET, key = process.env.RESEND_API_KEY;
  if (!secret || !key) return NextResponse.json({ error: "Not set up" }, { status: 503 });
  const resend = new Resend(key), payload = await req.text();
  let ev: ReturnType<typeof resend.webhooks.verify>;
  try {
    ev = resend.webhooks.verify({ payload, webhookSecret: secret, headers: { id: req.headers.get("svix-id") ?? "", timestamp: req.headers.get("svix-timestamp") ?? "", signature: req.headers.get("svix-signature") ?? "" } });
  } catch { return NextResponse.json({ error: "Bad signature" }, { status: 401 }); }
  if (ev.type !== "email.received") return NextResponse.json({ ok: true });
  const { data, error } = await resend.emails.receiving.get(ev.data.email_id);
  if (error || !data) { console.error("[group-trips] couldn't fetch a reply", error?.message); return NextResponse.json({ error: "Try again" }, { status: 502 }); }
  const text = data.text?.trim() || (data.html ?? "").replace(/<(style|script)[\s\S]*?<\/\1>/gi, "").replace(/<(br|\/p|\/div|\/tr|\/li)[^>]*>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&pound;/g, "£").replace(/&euro;/g, "€").replace(/&amp;/g, "&");
  try { await replyByCode([...(data.to ?? []), ...(data.cc ?? [])], data.from, text, ev.data.email_id); }
  catch (e) { if (!(e instanceof ApiError)) { console.error("[group-trips] couldn't file a reply", e instanceof Error ? e.message : e); return NextResponse.json({ error: "Try again" }, { status: 500 }); } }
  return NextResponse.json({ ok: true });
}
