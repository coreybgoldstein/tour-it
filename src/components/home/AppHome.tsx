import Link from "next/link";
import { ArrowRight, ChevronRight, Clapperboard, Flag, History, Trophy } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { YourTrips } from "@/components/front/FrontNav";
import { SiteNav } from "@/components/front/SiteNav";
import { Pic } from "@/components/group-trip/Reveal";
import { Shell } from "@/components/group-trip/ui";
import { HERO } from "@/lib/group-trip/photos";
import { START_AT } from "@/lib/group-trip/startAt";
import css from "@/components/front/front.module.css";

const MORE = [
  { icon: Flag, href: "/tour", title: "Find a course", text: "Scorecards, photos and what to expect" },
  { icon: Trophy, href: "/tee-up", title: "Games and scoring", text: "Set the format and keep score" },
  { icon: History, href: "/trips", title: "Past trips and rounds", text: "Results and memories from before" },
  { icon: Clapperboard, href: "/scout/videos", title: "Hole videos", text: "Clips from golfers who've played it" },
];

/** First screen in the app. Trips first, in the same look as the website. */
export default function AppHome() {
  return (
    <Shell nav={<SiteNav />} wide app>
      <div className={css.app}>
        <section className={css.hero} style={{ marginTop: 0 }}>
          <Pic path={HERO.kiawah.path} alt="" sizes="100vw" priority low />
          <div className={css.heroIn}>
            <h1>Golf trips, arranged for your group</h1>
            <Link href="/plan" className={css.go}>Start planning<ArrowRight size={26} strokeWidth={2.6} aria-hidden="true" /></Link>
          </div>
        </section>
        <div className={css.w}>
          <YourTrips />
          <section>
            <div className={css.head}><h2>Trip ideas</h2><Link href="/trip-ideas">See all</Link></div>
            <div className={css.places}>
              {START_AT.map((p) => (
                <Link key={p.key} href={`/plan?start=${p.key}`} className={css.place}><Pic path={p.photo} alt="" sizes="(max-width: 700px) 78vw, 33vw" /><span><b>{p.name}</b>{p.where}</span></Link>
              ))}
            </div>
          </section>
          <section>
            <h2>More from Tour It</h2>
            <ul className={css.rows}>{MORE.map((m) => <li key={m.href}><Link href={m.href}><m.icon size={24} aria-hidden="true" /><span><b>{m.title}</b><small>{m.text}</small></span><ChevronRight size={22} aria-hidden="true" /></Link></li>)}</ul>
          </section>
        </div>
      </div>
      <BottomNav light />
    </Shell>
  );
}
