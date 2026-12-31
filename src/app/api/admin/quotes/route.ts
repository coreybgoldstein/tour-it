import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/courseManagerAuth";
import { live } from "@/lib/group-trip/mail";
import { messageAct } from "@/lib/group-trip/messages";
import { adminAct, adminList } from "@/lib/group-trip/quotes";
import { body, handle } from "@/lib/group-trip/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const TALK = new Set(["paste", "drop", "relay", "useQuote", "usePass", "useQuestion"]);
const guard = async (fn: () => Promise<NextResponse>) => {
  const a = await requireAdmin(await createClient());
  return a instanceof NextResponse ? a : handle(fn);
};
const all = async (extra: object = {}) => NextResponse.json({ ...(await adminList()), live: live(), ...extra });

/** Quote requests and the companies we work with. Admins only. */
export const GET = () => guard(() => all());
export const POST = (req: NextRequest) => guard(async () => {
  const b = await body(req);
  return all((await (TALK.has(String(b.action)) ? messageAct(b) : adminAct(b))) ?? {});
});
