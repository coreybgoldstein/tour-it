import type { NextRequest } from "next/server";
import { tellOwner } from "@/lib/group-trip/mail";
import { SITE } from "@/lib/group-trip/quotes";
import { fromTwilio } from "@/lib/group-trip/text";
import { textCameIn } from "@/lib/group-trip/updates";

export const dynamic = "force-dynamic";

const xml = (say = "") => new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${say ? `<Message>${say}</Message>` : ""}</Response>`, { headers: { "Content-Type": "text/xml" } });

/** A golfer texted back. STOP takes them off. Anything else goes to Corey. */
export async function POST(req: NextRequest) {
  const fields = Object.fromEntries(new URLSearchParams(await req.text()));
  if (!fromTwilio(`${SITE()}/api/webhooks/texts`, fields, req.headers.get("x-twilio-signature"))) return new Response("Bad signature", { status: 401 });
  const from = fields.From ?? "", said = (fields.Body ?? "").slice(0, 1600);
  const who = await textCameIn(from, said);
  if (!who) return xml();
  await tellOwner(`${who.name} texted back${who.trip ? ` about ${who.trip.name}` : ""}`, `${who.name} (${from}) wrote:\n\n${said || "(a picture or an empty text)"}${who.trip ? `\n\nTheir trip:\n${SITE()}/t/${who.trip.slug}` : ""}`);
  return xml("Tour It: Got it. We passed this on to our team. For the plan, open your trip link.");
}
