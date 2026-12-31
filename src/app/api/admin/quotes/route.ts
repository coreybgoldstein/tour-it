import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/courseManagerAuth";
import { live } from "@/lib/group-trip/mail";
import { adminAct, adminList } from "@/lib/group-trip/quotes";
import { body, handle } from "@/lib/group-trip/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const guard = async (fn: () => Promise<NextResponse>) => {
  const a = await requireAdmin(await createClient());
  return a instanceof NextResponse ? a : handle(fn);
};
const all = async (extra: object = {}) => NextResponse.json({ ...(await adminList()), live: live(), ...extra });

/** Quote requests and the companies we work with. Admins only. */
export const GET = () => guard(() => all());
export const POST = (req: NextRequest) => guard(async () => all((await adminAct(await body(req))) ?? {}));
