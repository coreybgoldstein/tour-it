"use client";

import type { ReactNode } from "react";
import { BedDouble, Check, ExternalLink, Flag, Handshake, Plane, Wrench } from "lucide-react";
import { bookingPlan, type BookLink } from "@/lib/group-trip/booking";
import { DESTINATIONS } from "@/lib/group-trip/allDestinations";
import { usd } from "@/lib/group-trip/format";
import type { BookBy, CaptainTrip, GroupView, OptionView, QuoteView } from "@/lib/group-trip/types";
import Quotes from "./Quotes";
import { COST_NAME } from "./Trips";
import css from "./groupTrip.module.css";

function Item({ l }: { l: BookLink }) {
  return (
    <a className={css.bookItem} href={l.href} target="_blank" rel={l.paid ? "sponsored noopener noreferrer" : "noopener noreferrer"}>
      <span><b>{l.label}</b><small>{l.note}</small></span><ExternalLink size={18} aria-hidden="true" />
    </a>
  );
}
const linksFor = (o: OptionView, crew: number, home: string | null | undefined, sites: Record<string, string>, town: string | null) =>
  bookingPlan({ dest: DESTINATIONS.find((d) => d.slug === o.destSlug) ?? null, start: o.start, end: o.end, courses: o.courses, crew, home, sites, town, overnight: o.overnight });
type Plan = ReturnType<typeof linksFor>;

/** Rooms and tee times, for a group doing it themselves. */
function SelfLinks({ plan }: { plan: Plan }) {
  return (
    <>
      <div className={css.bookGrid}>
        {plan.stay.length > 0 && <div><h4><BedDouble size={18} aria-hidden="true" />Place to stay</h4>{plan.stay.map((l) => <Item key={l.href} l={l} />)}</div>}
        {plan.golf.length > 0 && <div><h4><Flag size={18} aria-hidden="true" />Tee times</h4>{plan.golf.map((l) => <Item key={l.courseId} l={l} />)}</div>}
      </div>
      {plan.stay.some((l) => l.paid) && <p className={css.fine}>Tour It may earn a commission if you book a place to stay through these links. It doesn&apos;t change your price.</p>}
    </>
  );
}

function Flights({ plan, children }: { plan: Plan; children: ReactNode }) {
  return (
    <div className={css.flights}>
      <div><h3><Plane size={24} aria-hidden="true" />Flights are on each of you</h3><p>{children}</p></div>
      {plan.fly && <Item l={plan.fly} />}
    </div>
  );
}

const WAYS: { by: BookBy; icon: typeof Flag; title: string; text: string; points: string[] }[] = [
  { by: "company", icon: Handshake, title: "Have a golf travel company do it", text: "You pay one price and they book it all.", points: ["Tee times, place to stay and rides, all in the quote", "Every quote laid out side by side", "Free to ask, and you can say no to all of them"] },
  { by: "self", icon: Wrench, title: "Book it ourselves", text: "You book each piece and split it up.", points: ["Reserve the hotel or house yourself", "Book each tee time with the course", "More work, but you control every piece"] },
];

/** The captain picks one way to book, and only sees what goes with it. */
export function CaptainBooking({ trip, picked, busy, onWay, onAsk, onChoose, onSay }: {
  trip: CaptainTrip; picked: OptionView; busy: boolean; onWay: (by: BookBy) => void;
  onAsk: (b: { email: string; note: string; food: string; agree: boolean }) => void; onChoose: (q: QuoteView) => void; onSay: (id: string, text: string) => Promise<boolean>;
}) {
  const plan = linksFor(picked, trip.golfers.length, trip.golfers.find((g) => g.isCaptain)?.homeAirport, trip.sites, trip.town);
  const won = trip.quotes?.list.find((x) => x.status === "CHOSEN"), set = trip.booked.some((x) => x.kind === "tee"), by = won ? "company" : trip.bookBy ?? (trip.quotes ? "company" : null);
  return (
    <section className={css.booking} aria-labelledby="booking">
      <h2 id="booking">{by ? "Booking it" : "How do you want to book it?"}</h2>
      {!won && <div className={css.ways} role="group" aria-labelledby="booking">
        {WAYS.map((w) => (
          <button key={w.by} type="button" aria-pressed={by === w.by} disabled={busy} onClick={() => by !== w.by && onWay(w.by)}>
            <span className={css.wayHead}><w.icon size={26} aria-hidden="true" /><b>{w.title}</b>{by === w.by && <Check size={24} strokeWidth={3} aria-hidden="true" />}</span>
            <span className={css.wayText}>{w.text}</span>
            <ul>{w.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </button>
        ))}
      </div>}
      {by === "company" && <Quotes trip={trip} ballpark={picked.avgCost} busy={busy} onAsk={onAsk} onChoose={onChoose} onSay={onSay} />}
      {by === "self" && <><p className={css.lead}>Start with the tee times, since those fill up first. Prices on these sites are live. Ours were ballparks.</p><SelfLinks plan={plan} /></>}
      {by && <Flights plan={plan}>{by === "company" ? set ? "Your tee times are in, so everyone can go ahead and buy theirs. Add yours below." : won ? "The quote doesn't cover getting there. Once the company confirms your dates, everyone can buy theirs." : "Quotes don't cover getting there. Hold off on buying until a company confirms your dates." : "Everyone's coming from somewhere different, so each golfer books their own."}</Flights>}
    </section>
  );
}

/** What everyone else needs to know: who's booking what, and what's left for them. */
export function GroupBooking({ trip, picked, home }: { trip: GroupView; picked: OptionView; home: string | null }) {
  const b = trip.booking, who = trip.isCaptainDevice ? "You" : trip.captainName, is = trip.isCaptainDevice ? "are" : "is", won = b?.won;
  const plan = linksFor(picked, trip.golfers.length, home, trip.sites, trip.town);
  if (!b) return null;
  return (
    <section className={css.booking} aria-labelledby="booking">
      <h2 id="booking">Who&apos;s booking what</h2>
      <div className={css.whoBooks}>
        <Handshake size={26} aria-hidden="true" />
        {won ? <p><b>{won.company} is booking the {won.includes.map((k) => COST_NAME[k].toLowerCase()).join(", ")}.</b> It&apos;s {usd(won.price)} a golfer{won.deposit ? `, with ${usd(won.deposit)} each up front` : ""}. {who} {trip.isCaptainDevice ? "have" : "has"} their contact, so don&apos;t book those pieces yourself.</p>
          : b.by === "company" ? <p><b>{who} {is} getting prices from golf travel companies.</b> They&apos;d cover the tee times, the place to stay and rides, all in one price. Nothing to book yet.{b.quoted ? ` ${b.quoted} ${b.quoted === 1 ? "quote is" : "quotes are"} in so far.` : ""}</p>
          : b.by === "self" ? <p><b>{who} {is} booking the tee times and the place to stay.</b> Check before you reserve anything, so you don&apos;t end up with two.</p>
          : <p><b>{who} {is} deciding how to book the tee times and the place to stay.</b> Nothing for you to book yet.</p>}
      </div>
      <Flights plan={plan}>{trip.booked.some((x) => x.kind === "tee") ? "The tee times are set, so go ahead and buy yours. Then add it to the trip, so everyone knows when you land." : won || b.by === "self" ? `Check with ${trip.isCaptainDevice ? "your group" : trip.captainName} that the dates are set, then buy yours.` : "Take a look at fares now, but wait to buy until the rest is booked."}</Flights>
      {b.by === "self" && <details className={css.more}><summary>See the places and courses</summary><SelfLinks plan={plan} /></details>}
    </section>
  );
}
