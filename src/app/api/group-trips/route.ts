import { NextResponse, type NextRequest } from "next/server";
import { SITE } from "@/lib/group-trip/quotes";
import { welcomeCaptain } from "@/lib/group-trip/updates";
import { ApiError, accountEmail, body, cleanDate, cleanSetup, db, handle, hash, limit, MAX_GOLFERS, newId, newSecret, newSlug, now, ok, setCaptain, signedIn } from "@/lib/group-trip/server";

export const dynamic = "force-dynamic";

/** The trips on whichever account is signed in here. */
export const GET = (req: NextRequest) => handle(async () => {
  limit(req, "gt-mine", 30);
  const user = await signedIn(req);
  const trips = user ? ok(await db().from("GroupTrip").select("slug,name").eq("captainUserId", user).order("createdAt", { ascending: false }).limit(12)) : [];
  return NextResponse.json({ signedIn: !!user, trips });
});

/** Start a group trip. No account needed: the browser that makes it is the captain. */
export const POST = (req: NextRequest) => handle(async () => {
  limit(req, "gt-create", 6);
  const b = await body(req), s = cleanSetup(b);
  // The short start: a name, some dates and how many are coming. The group fills in the rest.
  const crewSize = typeof b.crewSize === "number" && Number.isInteger(b.crewSize) ? Math.min(MAX_GOLFERS, Math.max(2, b.crewSize)) : null;
  const user = await signedIn(req), email = await accountEmail(user);
  const id = newId(), slug = newSlug(s.name), key = newSecret(), t = now();
  ok(await db().from("GroupTrip").insert({
    id, slug, captainKeyHash: hash(key), name: s.name, answers: s.answers, windows: s.windows, voteDeadline: s.voteDeadline, updatedAt: t, captainUserId: user, contactEmail: email, crewSize, surveyBy: crewSize ? cleanDate(b.surveyBy) : null,
  }));
  const { error } = await db().from("GroupTripGolfer").insert(
    s.golfers.map((g, i) => ({ ...g, id: newId(), tripId: id, isCaptain: i === 0, sortOrder: i, updatedAt: t })));
  if (error) {
    await db().from("GroupTrip").delete().eq("id", id);
    throw new ApiError(500, "We couldn't save that trip. Try again.");
  }
  // Signed in, so we know where to send it. Everyone else can ask for their link on the trip page.
  if (email) await welcomeCaptain(email, slug, `${SITE()}/plan/${slug}`, !!crewSize).catch((e) => console.error("[group-trips] welcome failed", e instanceof Error ? e.message : e));
  const res = NextResponse.json({ slug });
  setCaptain(res, slug, key);
  return res;
});
