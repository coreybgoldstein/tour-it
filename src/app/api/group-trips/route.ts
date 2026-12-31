import { NextResponse, type NextRequest } from "next/server";
import { ApiError, body, cleanSetup, db, handle, hash, limit, newId, newSecret, newSlug, now, ok, setCaptain } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";

/** Start a group trip. No account needed: the browser that makes it is the captain. */
export const POST = (req: NextRequest) => handle(async () => {
  limit(req, "gt-create", 6);
  const s = cleanSetup(await body(req));
  const id = newId(), slug = newSlug(s.name), key = newSecret(), t = now();
  ok(await db().from("GroupTrip").insert({
    id, slug, captainKeyHash: hash(key), name: s.name, answers: s.answers, windows: s.windows, voteDeadline: s.voteDeadline, updatedAt: t,
  }));
  const { error } = await db().from("GroupTripGolfer").insert(
    s.golfers.map((g, i) => ({ ...g, id: newId(), tripId: id, isCaptain: i === 0, sortOrder: i, updatedAt: t })));
  if (error) {
    await db().from("GroupTrip").delete().eq("id", id);
    throw new ApiError(500, "We couldn't save that trip. Try again.");
  }
  const res = NextResponse.json({ slug });
  setCaptain(res, slug, key);
  return res;
});
