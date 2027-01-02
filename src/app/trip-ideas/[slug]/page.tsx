import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { createClient as createAdminSb } from "@supabase/supabase-js";
import { getEnrichment } from "@/lib/tripEnrichment";
import { ArrowRight } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { SiteNav } from "@/components/front/SiteNav";
import { Back } from "@/components/group-trip/TopBar";
import { TripHero } from "@/components/group-trip/Trips";
import { Shell } from "@/components/group-trip/ui";
import { ideaPlace, seasonText } from "@/lib/group-trip/ideas";
import css from "@/components/front/front.module.css";
import ShareIdea from "./ShareIdea";

type Course = {
  id: string;
  name: string;
  city: string;
  state: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  courseType: "PUBLIC" | "SEMI_PRIVATE" | "PRIVATE" | null;
  latitude: number | null;
  longitude: number | null;
};

type Stop = {
  id: string;
  day: number;
  order: number;
  note: string | null;
  course: Course;
};

type Itinerary = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  whyThisTrip: string;
  heroImageUrl: string | null;
  vibeTag: string;
  costBand: string;
  bestSeasonStart: number;
  bestSeasonEnd: number;
  durationDays: number;
  stayRec: string;
  latitude: number;
  longitude: number;
  region: string;
  sourceGolfTripId: string | null;
  submittedBy: { id: string; username: string; displayName: string; avatarUrl: string | null } | null;
  stops: Stop[];
};

const SITE_URL = "https://www.touritgolf.com";

function adminClient() {
  return createAdminSb(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

async function fetchItinerary(slug: string): Promise<Itinerary | null> {
  // Service-role client: itineraries are public-read content; this also avoids
  // any RLS surprises while still being server-only.
  const sb = adminClient();

  const { data: it, error: itErr } = await sb
    .from("TripItinerary")
    .select("id, slug, name, tagline, whyThisTrip, heroImageUrl, vibeTag, costBand, bestSeasonStart, bestSeasonEnd, durationDays, stayRec, latitude, longitude, region, sourceGolfTripId, submittedByUserId")
    .eq("slug", slug)
    .single();
  if (itErr || !it) return null;

  // Hydrate the submitting user when this itinerary was user-converted
  // from a private GolfTrip (the "Submitted by @x" credit chip).
  let submittedBy: Itinerary["submittedBy"] = null;
  if ((it as any).submittedByUserId) {
    const { data: u } = await sb
      .from("User")
      .select("id, username, displayName, avatarUrl")
      .eq("id", (it as any).submittedByUserId)
      .maybeSingle();
    if (u) submittedBy = u as Itinerary["submittedBy"];
  }

  const { data: stops, error: stopsErr } = await sb
    .from("TripItineraryStop")
    .select("id, day, order, note, courseId")
    .eq("itineraryId", it.id)
    .order("day", { ascending: true })
    .order("order", { ascending: true });
  if (stopsErr) return null;

  const courseIds = (stops ?? []).map((s) => s.courseId);
  const { data: courses } = await sb
    .from("Course")
    .select("id, name, city, state, logoUrl, coverImageUrl, courseType, latitude, longitude")
    .in("id", courseIds);

  const courseById: Record<string, Course> = {};
  (courses ?? []).forEach((c) => (courseById[c.id] = c as Course));

  return {
    ...(it as Omit<Itinerary, "stops" | "submittedBy">),
    submittedBy,
    stops: (stops ?? []).map((s: any) => ({
      id: s.id,
      day: s.day,
      order: s.order,
      note: s.note,
      course: courseById[s.courseId],
    })),
  };
}

export async function generateStaticParams() {
  const sb = adminClient();
  const { data } = await sb.from("TripItinerary").select("slug");
  return (data ?? []).map((row) => ({ slug: row.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const it = await fetchItinerary(slug);
  if (!it) return { title: "Trip not found" };
  return {
    title: it.name,
    description: it.tagline,
    openGraph: {
      title: it.name,
      description: it.whyThisTrip.slice(0, 160),
      url: `${SITE_URL}/trip-ideas/${it.slug}`,
      type: "article",
    },
    twitter: { card: "summary_large_image", title: it.name, description: it.tagline },
  };
}

export const dynamicParams = true;

/** One idea, and one thing to do with it: start a trip there. */
export default async function TripIdeaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const it = await fetchItinerary(slug);
  if (!it) notFound();
  const d = ideaPlace(it.slug), enr = getEnrichment(it.slug), stops = it.stops.filter((s) => s.course);
  // Ideas that came from a group's own trip aren't on our list of places, so start from their first course.
  const start = d ? `/plan?idea=${d.slug}` : stops[0] ? `/plan?play=${encodeURIComponent(stops[0].course.name)}` : "/plan";
  const go = (
    <div className={css.ideaGo}>
      <Link href={start} className={css.go}>Plan this trip<ArrowRight size={26} strokeWidth={2.6} aria-hidden="true" /></Link>
      <ShareIdea name={it.name} url={`${SITE_URL}/trip-ideas/${it.slug}`} />
    </div>
  );
  const facts: [string, string | undefined][] = [
    ["When to go", seasonText([it.bestSeasonStart, it.bestSeasonEnd])],
    ["Getting there", enr ? `${enr.primaryAirport.name} (${enr.primaryAirport.code}), about ${enr.primaryAirport.driveMinutes} minutes by car. ${enr.rentalCarNeeded ? "You'll want a rental car." : "You can do it without a rental car."}` : undefined],
    ["Where to stay", enr?.lodging.group ?? it.stayRec],
    ["Food and drink", enr?.foodDrink],
    ["Good to know", enr?.skipIf ? `It may not suit your group if: ${enr.skipIf[0].toLowerCase()}${enr.skipIf.slice(1)}` : undefined],
  ];
  return (
    <Shell back={<Back />} nav={<SiteNav />}>
      <div className={css.idea} style={{ paddingBottom: 90, maxWidth: "none" }}>
        {d ? <TripHero slug={d.slug} courses={d.courses} title={it.name} sub={`${it.durationDays} days. ${seasonText(d.season)}`} /> : <h1>{it.name}</h1>}
        {go}
        <section><h2>Why this trip</h2><p>{it.whyThisTrip}</p>
          {it.submittedBy && <p>Shared by <Link href={`/profile/${it.submittedBy.id}`}>@{it.submittedBy.username}</Link></p>}
        </section>
        <section><h2>A sample itinerary</h2>
          <p>A starting point. We&apos;ll adjust the courses to your dates, budget and level of play.</p>
          <ol className={css.stops}>
            {stops.map((s) => <li key={s.id}><small>Day {s.day}</small><Link href={`/courses/${s.course.id}?from=trip-idea&slug=${encodeURIComponent(it.slug)}`}>{s.course.name}</Link>{s.note && <p>{s.note}</p>}</li>)}
          </ol>
        </section>
        <section><h2>The details</h2><dl className={css.facts}>{facts.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
        {go}
      </div>
      <BottomNav light />
    </Shell>
  );
}
