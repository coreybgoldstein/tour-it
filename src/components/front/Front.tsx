import Link from "next/link";
import { ArrowRight, CalendarDays, History, MapPinned, Trophy } from "lucide-react";
import { HERO } from "@/lib/group-trip/photos";
import { START_AT } from "@/lib/group-trip/startAt";
import { Pic } from "@/components/group-trip/Reveal";
import { Shell } from "@/components/group-trip/ui";
import { FrontNav, YourTrips } from "./FrontNav";
import css from "./front.module.css";

const STEPS = [
  ["Tell us who's coming", "Names and cities are enough. Add dates, budget and must-play courses if you know them."],
  ["Get four trips", "Each one has courses, a place to stay and a price for every golfer from where they live."],
  ["Let the group vote", "Drop one link in the group chat. Everyone ranks the trips, and nobody needs an account."],
  ["Get it booked", "We ask golf travel companies to price your trip, and you compare what comes back. Or book it yourselves."],
];
const MORE = [
  { icon: MapPinned, href: "/tour", when: "Before", title: "Know the courses", text: "Scorecards, photos and what makes each one worth the drive." },
  { icon: CalendarDays, href: "/plan", when: "On the trip", title: "One page for everyone", text: "Tee times, flights, rides and the day by day, all behind one link." },
  { icon: Trophy, href: "/tee-up", when: "On the trip", title: "Run a game", text: "Set up the match, keep score and settle up at the end." },
  { icon: History, href: "/trips", when: "After", title: "Look back", text: "Your group's past trips, rounds and results." },
];

/** touritgolf.com. Trips first, everything else after. */
export default function Front() {
  return (
    <Shell nav={<FrontNav />} wide>
      <section className={css.hero}>
        <Pic path={HERO.kiawah.path} alt="" sizes="100vw" priority low />
        <div className={css.heroIn}>
          <h1>Plan a golf trip your whole group wants to go on</h1>
          <p>Tell us who&apos;s coming. We&apos;ll find four trips with real courses and ballpark prices, and your group picks the winner.</p>
          <Link href="/plan" className={css.go}>Plan a trip<ArrowRight size={26} strokeWidth={2.6} aria-hidden="true" /></Link>
          <small>Free. No login, no app.</small>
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
          <h2>Got a place in mind?</h2>
          <p className={css.lead}>Start there. We&apos;ll build a trip around it and show you two others to compare.</p>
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
          <h2>Before, during and after</h2>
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
