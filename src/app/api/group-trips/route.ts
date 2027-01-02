import { NextResponse, type NextRequest } from "next/server";
import { SITE, cleanEmail } from "@/lib/group-trip/quotes";
import { welcomeCaptain } from "@/lib/group-trip/updates";
import { ApiError, accountEmail, body, cleanDate, cleanSetup, db, handle, hash, limit, MAX_GOLFERS, newId, newSecret, newSlug, now, ok, setCaptain, signedIn } from "@/lib/group-trip/server";
import type { MyTrip } from "@/lib/group-trip/types";

export const dynamic = "force-dynamic";

/** The trips on whichever account is signed in here. */
export const GET = (req: NextRequest) => handle(async () => {
  limit(req, "gt-mine", 30);
  const user = await signedIn(req);
  const email = await accountEmail(user), rows = user ? ok(await db().from("GroupTrip").select("slug,name,status,surveyBy,createdAt").eq("captainUserId", user).order("createdAt", { ascending: false }).limit(30)) as { slug: string; name: string; status: string; surveyBy: string | null; createdAt: string }[] : [];
  const trips: MyTrip[] = rows.map((t) => ({ slug: t.slug, name: t.name, made: t.createdAt.slice(0, 10), stage: t.status === "LOCKED" ? "locked" : t.status === "VOTING" ? "vote" : t.surveyBy ? "replies" : "setup" }));
  return NextResponse.json({ signedIn: !!user, email, trips });
});

/** Start a group trip. No account needed: the browser that makes it is the captain. */
export const POST = (req: NextRequest) => handle(async () => {
  limit(req, "gt-create", 6);
  const b = await body(req), s = cleanSetup(b);
  // The short start: a name, some dates and how many are coming. The group fills in the rest.
  const crewSize = typeof b.crewSize === "number" && Number.isInteger(b.crewSize) ? Math.min(MAX_GOLFERS, Math.max(2, b.crewSize)) : null;
  const user = await signedIn(req), typed = cleanEmail(b.email);
  if (!s.golfers[0]?.name) throw new ApiError(400, "Please add your name.");
  if (!typed && typeof b.email === "string" && b.email.trim()) throw new ApiError(400, "Please check your email address.");
  const email = typed ?? await accountEmail(user);
  if (!email) throw new ApiError(400, "Please add your email so we can reach you about the trip.");
  const id = newId(), slug = newSlug(s.name), key = newSecret(), t = now();
  ok(await db().from("GroupTrip").insert({
    id, slug, captainKeyHash: hash(key), name: s.name, answers: s.answers, windows: s.windows, voteDeadline: s.voteDeadline, updatedAt: t, captainUserId: user, contactEmail: email, crewSize, surveyBy: crewSize ? cleanDate(b.surveyBy) : null,
  }));
  const { error } = await db().from("GroupTripGolfer").insert(
    s.golfers.map((g, i) => ({ ...g, id: newId(), tripId: id, isCaptain: i === 0, sortOrder: i, updatedAt: t, ...(i ? {} : { email, reachBy: "email", reachOkAt: t }) })));
  if (error) {
    await db().from("GroupTrip").delete().eq("id", id);
    throw new ApiError(500, "We couldn't save that trip. Try again.");
  }
  // Signed in, their account opens it. Everyone else gets the private link, so a lost phone doesn't lose the trip.
  await welcomeCaptain(email, slug, `${SITE()}/plan/${slug}${user ? "" : `#key=${key}`}`, !!crewSize).catch((e) => console.error("[group-trips] welcome failed", e instanceof Error ? e.message : e));
  const res = NextResponse.json({ slug });
  setCaptain(res, slug, key);
  return res;
});
