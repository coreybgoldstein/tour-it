"use client";

import type { ReactNode } from "react";
import { AlertTriangle, ChevronDown, Flag as FlagIcon, Plane } from "lucide-react";
import { about, likely, near25, nightsBetween, span, usd } from "@/lib/group-trip/format";
import { sayOdds, type FunItem } from "@/lib/group-trip/fun";
import { tripPhoto } from "@/lib/group-trip/photos";
import { airportsOf, place } from "@/lib/group-trip/places";
import { ground, minutes, type Ground, type Port } from "@/lib/group-trip/logistics";
import { travel } from "@/lib/group-trip/travel";
import type { AiNote, CostLine, TripCourse } from "@/lib/group-trip/types";
import { CostIcon, FunIcon, TripTags } from "./icons";
import { Badge, Outline, PhotoCredit, PlaceChip, Poster } from "./Place";
import { Pic } from "./Reveal";
import TripMap from "./TripMap";
import { RouteMap } from "./ui";
import css from "./groupTrip.module.css";

export function Rounds({ courses }: { courses: TripCourse[] }) {
  return (
    <><ul className={css.rounds}>
      {courses.map((c) => <li key={c.id}><span>{c.url || !c.id.startsWith("w:") ? <a href={c.url ?? `/courses/${c.id}`} target="_blank" rel="noreferrer">{c.name}</a> : c.name}</span><span>{c.rough && <small>Rough guess</small>}{about(c.fee)}</span></li>)}
    </ul>
    {courses.some((c) => c.rough) && <p className={css.roughNote}>Rough guess means we don&apos;t have a price we trust yet. It&apos;s based on similar courses nearby, and we&apos;re still digging.</p>}</>
  );
}

export function TripPhoto({ slug, courses, name, children, sizes }: { slug: string; courses: TripCourse[]; name: string; children?: ReactNode; sizes: string }) {
  const p = tripPhoto(slug, courses);
  return (
    <div className={css.shot}>
      {p ? <Pic path={p.path} alt={p.name} sizes={sizes} /> : <Poster slug={slug} courses={courses} />}
      {p && <Badge slug={slug} courses={courses} />}
      {children}
      <div className={css.shotText}><h3>{name}</h3>{p && <span>{p.name}<PhotoCredit slug={p.path.startsWith("/") ? slug : ""} /></span>}</div>
    </div>
  );
}

/** Top of a locked-in trip: the place, its flag, and where it sits on the map. */
export function TripHero({ slug, courses, title, sub }: { slug: string; courses: TripCourse[]; title: string; sub: ReactNode }) {
  const p = tripPhoto(slug, courses);
  return (
    <header className={css.tripHero}>
      <div className={css.tripHeroShot}>
        {p ? <Pic path={p.path} alt={p.name} sizes="(max-width: 1280px) 100vw, 1280px" priority low /> : <Poster slug={slug} courses={courses} />}
        {p && <p>{p.name}<PhotoCredit slug={p.path.startsWith("/") ? slug : ""} /></p>}
      </div>
      <div className={css.tripHeroText}><div><PlaceChip slug={slug} /><h1>{title}</h1><p>{sub}</p></div>{p && <Outline slug={slug} />}</div>
    </header>
  );
}

/** The small print on games and shows. Once per page, not once per card. */
export function FunNotes({ items }: { items: FunItem[] }) {
  const say = [
    items.some((x) => x.odds) && "Percentages are the chance of a home game while you're there, going by past seasons. Check the schedule once it's out.",
    items.some((x) => x.shaky) && "MLB is in a lockout right now, so 2027 games aren't certain.",
    items.some((x) => x.checkDates) && "Shows and events are in season then, so check dates before you plan around one.",
  ].filter(Boolean).join(" ");
  return say ? <p className={css.fine}>{say}</p> : null;
}

export function FunList({ items, notes }: { items: FunItem[]; notes?: boolean }) {
  if (!items.length) return null;
  return (
    <>
      <h4>While you&apos;re there</h4>
      <ul className={css.fun}>{items.map((x) => <li key={x.text} data-wanted={x.wanted}><FunIcon kind={x.kind} /><span>{x.text}{x.odds && <b className={css.odds}>{sayOdds(x.odds)} chance</b>}</span></li>)}</ul>
      {notes && <FunNotes items={items} />}
    </>
  );
}

export function TripCard({ tag, slug, name, start, end, avg, courses, rounds, why, ai, writing, fun, on, index = 0, deal, onPick, children }: {
  tag: string; slug: string; name: string; start: string; end: string; avg: number; courses: TripCourse[]; rounds: number; why: string[]; ai?: AiNote | null; writing?: boolean; fun: FunItem[]; on?: boolean; index?: number; deal?: boolean; onPick?: () => void; children?: ReactNode;
}) {
  return (
    <article className={css.card} data-on={on} data-deal={deal} data-pick={!!onPick}
      // Anywhere on the card picks it. Links and buttons still do their own thing.
      onClick={onPick && ((e) => { if (!(e.target as HTMLElement).closest("a,button")) onPick(); })}
      style={{ "--i": index } as React.CSSProperties}>
      <TripPhoto slug={slug} courses={courses} name={name} sizes="(max-width: 900px) 100vw, 400px"><span className={css.flag}>{tag}</span></TripPhoto>
      <TripTags slug={slug} max={3} />
      <div className={css.priceRow}><span className={css.price}>{about(avg)}</span><span>per person<br />likely {likely(avg)}</span></div>
      <div className={css.pitch} aria-live="polite">{writing ? <><p className={css.mut}>Checking this one against your answers</p><i className={css.wait} /><i className={css.wait} /></> : ai && <><p>{ai.why}</p>{ai.headsUp && <p className={css.heads}><AlertTriangle size={18} strokeWidth={2.4} aria-hidden="true" /><span>{ai.headsUp}</span></p>}</>}</div>
      <div><h4>{span(start, end)}{rounds > courses.length ? `, ${rounds} rounds on ${courses.length} courses` : `, ${courses.length} ${courses.length === 1 ? "round" : "rounds"}`}</h4><Rounds courses={courses} /></div>
      <div><FunList items={fun} /></div>
      <ul className={css.why}>{why.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className={css.act}>{children}</div>
    </article>
  );
}

export const COST_NAME: Record<CostLine["kind"] | "there", string> = { golf: "Golf", stay: "Lodging", food: "Food and drinks", around: "Getting around", there: "Getting there" };

/** One airport: what it takes to get there, and the drive once you land. */
function PortInfo({ p, g, best }: { p: Port; g: Ground; best: boolean }) {
  return (
    <div className={css.port}>
      <Plane size={20} aria-hidden="true" />
      <p><b>{p.city} ({p.code})</b>{best ? "" : ", the closest airport"}<br />
        {p.small ? (g.abroad ? "You'd connect on the way from the US." : "It's a smaller airport, so most people connect.") : g.abroad ? "Some US cities fly there direct." : "A big airport, so there are plenty of flights."}<br />
        About {minutes(p.toBase)} by car to {g.base.name}.</p>
    </div>
  );
}

/** What's behind each line of the price. */
function More({ kind, amount, g, nights, rounds }: { kind: CostLine["kind"] | "there"; amount: number; g: Ground; nights: number; rounds: number | null }) {
  const near = (min: number) => (min < 8 ? `right by ${g.base.name}` : `${minutes(min)} from ${g.base.name}`);
  if (kind === "golf") return (
    <>
      <ul className={css.moreList}>{g.stops.map(({ c, min }) => <li key={c.id}><span><b>{c.name}</b><small>{c.rough ? "Rough guess at the price" : c.est ? "Our estimate" : "Published rate"}, {near(min)}{c.guest ? ". You have to stay at the resort to play it" : ""}</small></span><b>{about(c.fee)}</b></li>)}</ul>
      {rounds != null && rounds > g.stops.length && <p>{rounds} rounds on {g.stops.length} courses, so you&apos;d play some twice.</p>}
      {g.stops.some((s) => s.c.est || s.c.rough) && <p>A quote replaces the estimates with real prices.</p>}
    </>
  );
  if (kind === "stay") return <><p><b>{g.d.stay}.</b></p><p>{g.gate ? `About ${minutes(g.gate.toBase)} from ${g.gate.city} airport, or ${minutes(g.port.toBase)} from ${g.port.city}` : `About ${minutes(g.port.toBase)} from the airport`}. Your courses are {g.stops.length > 1 ? `${minutes(Math.min(...g.stops.map((s) => s.min)))} to ${minutes(g.longest.min)}` : minutes(g.longest.min)} away.</p></>;
  if (kind === "food") return <p>Works out to about {usd(Math.round(amount / (nights + 1) / 5) * 5)} a day each. It&apos;s a ballpark for this area, based on how you said you&apos;d eat.</p>;
  if (kind === "around") return <><p>Your longest drive is <b>{g.longest.c.name}</b>, about {minutes(g.longest.min)} each way.</p><p>All the driving adds up to about {Math.max(1, Math.round(g.total / 60))} {Math.round(g.total / 60) > 1 ? "hours" : "hour"} over the trip, airport included.{g.total > 480 ? " That's a lot of time in the car, so a van with a driver is worth pricing." : ""}</p></>;
  return (
    <>
      {g.gate && <PortInfo p={g.gate} g={g} best />}
      <PortInfo p={g.port} g={g} best={!g.gate} />
      <div className={css.port}><FlagIcon size={20} aria-hidden="true" /><p><b>First round: {g.first.c.name}</b><br />About {minutes(g.first.min)} from {g.base.name}. An easy start while you shake off the flight.</p></div>
      {g.d.abroad?.know && <p>{g.d.abroad.know}</p>}
    </>
  );
}

/** Every line of the price, and the total they add up to. Tap a line for what's behind it. */
export function CostList({ costs, there, thereNote, totalNote, trip, showPort }: { costs: CostLine[]; there: number; thereNote: string; totalNote: string; trip: { slug: string; courses: TripCourse[]; start: string; end: string }; /** Start with the airport details open. */ showPort?: boolean }) {
  const lines = [...costs, { kind: "there" as const, amount: there, detail: thereNote }];
  const total = lines.reduce((s, x) => s + near25(x.amount), 0), g = ground(trip.slug, trip.courses);
  const nights = nightsBetween(trip.start, trip.end), rounds = parseInt(costs.find((x) => x.kind === "golf")?.detail ?? "", 10) || null;
  return (
    <div className={css.costs}>
      <div className={css.costBar} aria-hidden="true">{lines.map((x) => <i key={x.kind} data-kind={x.kind} style={{ flexGrow: x.amount }} />)}</div>
      <ul>
        {lines.map((x) => {
          const row = <><CostIcon kind={x.kind} /><span><b>{COST_NAME[x.kind]}</b><small>{x.detail}</small></span><b>{x.amount < 25 ? "Gas" : about(x.amount)}</b></>;
          return <li key={x.kind} data-kind={x.kind}>{g ? <details open={(showPort && x.kind === "there") || undefined}><summary>{row}<ChevronDown size={20} className={css.chev} aria-hidden="true" /></summary><div className={css.behind}><More kind={x.kind} amount={x.amount} g={g} nights={nights} rounds={rounds} /></div></details> : <div>{row}</div>}</li>;
        })}
        <li className={css.costTotal}><div><span><b>All in</b><small>{totalNote}</small></span><b>{about(total)}</b></div></li>
      </ul>
    </div>
  );
}

const HOW = { drive: "Drive from", fly: "Fly from", unknown: "" };

/** What it costs, the map, and what each person pays. Only uses where they live, never budgets. */
export function TripDetail({ destName, destAirport, airportMin, base, costs, golfers, trip }: {
  trip: { slug: string; courses: TripCourse[]; start: string; end: string }; destName: string; destAirport: string; airportMin: number; base: number; costs: CostLine[] | null; golfers: { id: string; name: string; homeAirport: string | null }[];
}) {
  const legs = golfers.map((g) => travel(g.homeAirport, destAirport, airportMin));
  const g = ground(trip.slug, trip.courses), into = g ? (g.gate ? `${g.gate.code} or ${g.port.code}` : g.port.code) : destAirport;
  const there = legs.length ? legs.reduce((s, l) => s + l.cost, 0) / legs.length : 0;
  return (
    <section className={css.detail} key={destName}>
      <h2>What everyone pays for {destName}</h2>
      <div className={css.detailGrid}>
        {costs && <CostList costs={costs} there={there} thereNote="Group average. It's different for each of you, see below" totalNote="Average per person" trip={trip} showPort />}
        <div className={css.maps}>
          {g && <TripMap g={g} />}
          {!g?.abroad && <RouteMap destAirport={destAirport} destName={destName} homes={golfers.map((x) => x.homeAirport)} />}
        </div>
        <div className={css.span}>
          <div className={css.tableWrap}>
            <table className={css.table}>
              <thead><tr><th>Golfer</th><th>Getting there</th><th className={css.r}>Travel</th>{costs ? costs.map((c) => <th key={c.kind} className={`${css.r} ${css.colWide}`}>{COST_NAME[c.kind]}</th>) : <th className={`${css.r} ${css.colWide}`}>Golf and lodging</th>}<th className={css.r}>All in</th></tr></thead>
              <tbody>
                {golfers.map((g, i) => {
                  const t = legs[i], p = place(g.homeAirport);
                  return (
                    <tr key={g.id}>
                      <td>{g.name}</td>
                      <td>{t.how === "unknown" || !p ? "No city yet" : <>{HOW[t.how]} {p.name}{t.how === "fly" && <small className={css.ports}>{airportsOf(p)} into {into}</small>}</>}</td>
                      <td className={css.r}>{t.cost < 25 ? "Gas" : about(t.cost)}</td>
                      {costs ? costs.map((c) => <td key={c.kind} className={`${css.r} ${css.colWide}`}>{about(c.amount)}</td>) : <td className={`${css.r} ${css.colWide}`}>{about(base)}</td>}
                      <td className={css.r}><b>{about(base + t.cost)}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className={css.fine}>These are ballparks to get you close, not quotes. Golf uses public rates, travel is estimated from distance instead of live fares, and food is a rough daily number based on how you said you&apos;d eat.{costs ? " Tips, caddies and tickets to games or shows are extra." : " This vote went out before we added food, so food and drinks are extra."}</p>
        </div>
      </div>
    </section>
  );
}
