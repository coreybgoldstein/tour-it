import { NextResponse, type NextRequest } from "next/server";
import { ApiError, body, captainView, db, groupView, handle, hash, isCaptain, limit, loadGolfers, loadTrip, myGolfer, newSecret, now, ok, setGolfer } from "@/lib/group-trip/server";
import { setReach } from "@/lib/group-trip/updates";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ slug: string }> };

/** Sign up for trip updates by text or email, change it, or turn it off. No login: tap your name once and this phone is you. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-reach", 20);
  const t = await loadTrip((await params).slug), b = await body(req), golfers = await loadGolfers(t.id);

  if (b.asCaptain === true) {
    const g = golfers.find((x) => x.isCaptain);
    if (!isCaptain(req, t) || !g) throw new ApiError(403, "Only the captain can do that.");
    await setReach(t, g, b);
    return NextResponse.json({ trip: await captainView(t) });
  }

  let g = myGolfer(req, t.slug, golfers), secret: string | null = null;
  if (!g) {
    const pick = golfers.find((x) => x.id === b.golferId);
    if (!pick) throw new ApiError(400, "Tap your name first.");
    if (pick.isCaptain && !isCaptain(req, t)) throw new ApiError(403, `${pick.name} is the captain. Captains sign up from the device they made the trip on.`);
    secret = newSecret();
    const won = ok(await db().from("GroupTripGolfer").update({ claimHash: hash(secret), updatedAt: now() }).eq("id", pick.id).is("claimHash", null).select("id"));
    if (!won?.length) throw new ApiError(409, `Someone already answered as ${pick.name} on another phone. Use that one.`);
    g = pick;
  }
  try { await setReach(t, g, b); }
  catch (e) {
    // Don't leave the name taken by a sign-up that didn't happen.
    if (secret) await db().from("GroupTripGolfer").update({ claimHash: null }).eq("id", g.id).eq("claimHash", hash(secret));
    throw e;
  }
  const res = NextResponse.json({ trip: await groupView(req, t, g.id) });
  if (secret) setGolfer(res, t.slug, g.id, secret);
  return res;
});
