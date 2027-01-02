import Link from "next/link";
import type { Metadata } from "next";
import { createClient as createAdminSb } from "@supabase/supabase-js";
import BottomNav from "@/components/BottomNav";
import { SiteNav } from "@/components/front/SiteNav";
import { Poster } from "@/components/group-trip/Place";
import { Pic } from "@/components/group-trip/Reveal";
import { Back } from "@/components/group-trip/TopBar";
import { Shell } from "@/components/group-trip/ui";
import { ideaPlace, seasonText } from "@/lib/group-trip/ideas";
import { tripPhoto } from "@/lib/group-trip/photos";
import css from "@/components/front/front.module.css";

export const metadata: Metadata = {
  title: "Trip Ideas",
  description: "Golf trips we've already mapped out. Choose one and we'll plan it around your group.",
};
export const revalidate = 3600;

type Idea = { slug: string; name: string; region: string };

async function fetchIdeas(): Promise<Idea[]> {
  const sb = createAdminSb(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data } = await sb.from("TripItinerary").select("slug, name, region").order("name");
  return (data as Idea[]) ?? [];
}

export default async function TripIdeas() {
  // A group's own past trips can be shared as ideas too. Only ones we can plan from go in the list.
  const ideas = (await fetchIdeas()).flatMap((i) => { const d = ideaPlace(i.slug); return d ? [{ ...i, d, photo: tripPhoto(d.slug, d.courses) }] : []; });
  return (
    <Shell back={<Back />} nav={<SiteNav />} wide>
      <div className={css.w} style={{ paddingTop: 30, paddingBottom: 120 }}>
        <h1>Trip ideas</h1>
        <p className={css.lead}>Choose one and we&apos;ll plan it around your group.</p>
        <ul className={css.ideas}>
          {ideas.map((i) => (
            <li key={i.slug}><Link href={`/trip-ideas/${i.slug}`}>
              <div className={css.place}>{i.photo ? <Pic path={i.photo.path} alt="" sizes="(max-width: 640px) 100vw, 33vw" /> : <Poster slug={i.slug} courses={i.d.courses} />}<span><b>{i.name}</b>{i.region}</span></div>
              <p>{seasonText(i.d.season)}</p>
            </Link></li>
          ))}
        </ul>
      </div>
      <BottomNav light />
    </Shell>
  );
}
