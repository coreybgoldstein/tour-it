import Link from "next/link";
import { ArrowRight, CalendarDays, History, MapPinned, Trophy } from "lucide-react";
import { HERO } from "@/lib/group-trip/photos";
import { START_AT } from "@/lib/group-trip/startAt";
import { Pic } from "@/components/group-trip/Reveal";
import { Shell } from "@/components/group-trip/ui";
import { FrontNav, YourTrips } from "./FrontNav";
import css from "./front.module.css";

const STEPS = [
  ["Tell us about your group", "Who's coming, when you'd like to go and the golf you love to play."],
  ["Review your trips", "Courses, lodging and pricing, selected for your group and priced from each golfer's home city."],
  ["Decide together", "Share one private link. Everyone ranks their favorites, and you make the final call."],
  ["Book your trip", "Golf travel specialists compete for your trip. Choose the offer you like best."],
];
const MORE = [
  { icon: MapPinned, href: "/tour", when: "Before", title: "Course guides", text: "Scorecards, photos and what to expect from each round." },
  { icon: CalendarDays, href: "/plan", when: "On the trip", title: "Your itinerary", text: "Tee times, flights and daily plans, shared with the whole group." },
  { icon: Trophy, href: "/tee-up", when: "On the trip", title: "Matches and scoring", text: "Set the format, keep score and settle up at the end." },
  { icon: History, href: "/trips", when: "After", title: "Trip history", text: "Past trips and results, ready for when you plan the next one." },
];

/** touritgolf.com. Trips first, everything else after. */
export default function Front() {
  return (
    <Shell nav={<FrontNav />} wide>
      <section className={css.hero}>
        <Pic path={HERO.kiawah.path} alt="" sizes="100vw" priority low />
        <div className={css.heroIn}>
          <h1>Golf trips, arranged for your group</h1>
          <p>From the first idea to the final putt.</p>
          <Link href="/plan" className={css.go}>Start planning<ArrowRight size={26} strokeWidth={2.6} aria-hidden="true" /></Link>
        </div>
        <span className={css.credit}>{HERO.kiawah.name}, {HERO.kiawah.where}</span>
      </section>

      <div className={css.w}>
        <YourTrips />

        <section>
          <h2>How it works</h2>
          <ol className={css.steps}>{STEPS.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </section>

        <section>
          <h2>Start with a destination</h2>
          <p className={css.lead}>Choose a favorite and we&apos;ll plan around it.</p>
          <div className={css.places}>
            {START_AT.map((p) => (
              <Link key={p.key} href={`/plan?start=${p.key}`} className={css.place}>
                <Pic path={p.photo} alt="" sizes="(max-width: 700px) 78vw, 33vw" />
                <span><b>{p.name}</b>{p.where}</span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2>With you the whole way</h2>
          <div className={css.more}>
            {MORE.map((m) => <Link key={m.title} href={m.href}><m.icon size={30} aria-hidden="true" /><small>{m.when}</small><h3>{m.title}</h3><p>{m.text}</p></Link>)}
          </div>
        </section>
      </div>

      <footer className={css.foot}>
        <div className={css.w}>
          <p>Tour It</p>
          <nav aria-label="More pages"><Link href="/about">About</Link><Link href="/plan/photos">Photo credits</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href="mailto:corey@touritgolf.com">Contact</a></nav>
        </div>
      </footer>
    </Shell>
  );
}
