import { NextResponse, type NextRequest } from "next/server";
import { weighIn } from "@/lib/group-trip/planServer";
import { ApiError, body, db, groupView, handle, hash, isCaptain, limit, loadGolfers, loadTrip, myGolfer, newSecret, now, ok, setGolfer } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ slug: string }> };

/** The group weighing in on the day by day. No login: tap your name once and this phone is you. */
export const POST = (req: NextRequest, { params }: Ctx) => handle(async () => {
  limit(req, "gt-plan", 60);
  const t = await loadTrip((await params).slug);
  if (t.status !== "LOCKED") throw new ApiError(409, "Your captain reopened the vote. Refresh to see it.");
  const b = await body(req), golfers = await loadGolfers(t.id);
  let id = myGolfer(req, t.slug, golfers)?.id, secret: string | null = null;
  if (!id) {
    const g = golfers.find((x) => x.id === b.golferId);
    if (!g) throw new ApiError(400, "Tap your name first.");
    if (g.isCaptain && !isCaptain(req, t)) throw new ApiError(403, `${g.name} is the captain. Captains answer from the device they made the trip on.`);
    secret = newSecret();
    const won = ok(await db().from("GroupTripGolfer").update({ claimHash: hash(secret), updatedAt: now() }).eq("id", g.id).is("claimHash", null).select("id"));
    if (!won?.length) throw new ApiError(409, `Someone already answered as ${g.name} on another phone. Use that one.`);
    id = g.id;
  }
  await weighIn(t, id, b);
  const res = NextResponse.json({ trip: await groupView(req, t, id) });
  if (secret) setGolfer(res, t.slug, id, secret);
  return res;
});
