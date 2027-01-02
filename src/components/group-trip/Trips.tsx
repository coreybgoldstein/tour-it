"use client";

import type { ReactNode } from "react";
import { AlertTriangle, ChevronDown, ExternalLink, Flag, Plane, MoonStar } from "lucide-react";
import { myFlight } from "@/lib/group-trip/flights";
import { about, likely, near25, nightsBetween, usd, whenText } from "@/lib/group-trip/format";
import { sayOdds, type FunItem } from "@/lib/group-trip/fun";
import { tripPhoto } from "@/lib/group-trip/photos";
import { airportsOf, place } from "@/lib/group-trip/places";
import { ground, minutes, type Ground, type Port } from "@/lib/group-trip/logistics";
import { travel } from "@/lib/group-trip/travel";
import type { AiNote, CostLine, TripCourse } from "@/lib/group-trip/types";
import { CostIcon, FunIcon, TripTags } from "./icons";
import { Emblem, Outline, PhotoCredit, PlaceChip, Poster } from "./Place";
import { Pic } from "./Reveal";
import TripMap from "./TripMap";
import { RouteMap } from "./ui";
import css from "./groupTrip.module.css";

/** Worth playing, hard to play. Says so, and names something easier. */
function Tough({ c, onEasier }: { c: TripCourse; onEasier?: () => void }) {
  if (!c.tough) return null;
  const e = c.tough.easier;
  return (
    <p className={css.tough}><Flag size={16} strokeWidth={2.4} aria-hidden="true" /><span><b>Bucket list course, but it plays tough.</b>{e && <> {e.sure ? <>{e.name} is easier, in the same area, and {about(e.fee)}.</> : <>{e.name} is a lower-key option in the same area, {about(e.fee)}.</>}</>}
      {e && onEasier && <button type="button" className={css.link} onClick={onEasier}>Play {e.name} instead</button>}</span></p>
  );
}

/** A course, linked to its own website. Ours goes to the Tour It page first, with the site next to it. */
export function CourseName({ c }: { c: TripCourse }) {
  const site = c.site ?? c.url, ours = !c.id.startsWith("w:");
  return (
    <span className={css.course}>
      {ours ? <a href={`/courses/${c.id}`} target="_blank" rel="noreferrer">{c.name}</a> : site ? <a href={site} target="_blank" rel="noreferrer">{c.name}</a> : <span>{c.name}</span>}
      {site && <a href={site} target="_blank" rel="noreferrer" className={css.site} aria-label={`${c.name} website`} title="Course website"><ExternalLink size={15} strokeWidth={2.2} aria-hidden="true" /></a>}
    </span>
  );
}

export function Rounds({ courses }: { courses: TripCourse[] }) {
  return (
    <><ul className={css.rounds}>
      {courses.map((c) => <li key={c.id}><CourseName c={c} /><span>{c.rough && <small>Rough guess</small>}{about(c.fee)}</span><Tough c={c} /></li>)}
    </ul>
    {courses.some((c) => c.rough) && <p className={css.roughNote}>Rough guess means we don&apos;t have a solid price yet, so we went by similar courses nearby.</p>}</>
  );
}

export function TripPhoto({ slug, courses, name, children, sizes }: { slug: string; courses: TripCourse[]; name: string; children?: ReactNode; sizes: string }) {
  const p = tripPhoto(slug, courses);
  return (
    <div className={css.shot}>
      {p ? <Pic path={p.path} alt={p.name} sizes={sizes} /> : <Poster slug={slug} courses={courses} />}
      {p && <Emblem slug={slug} courses={courses} />}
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
      <div className={css.tripHeroText}><div><PlaceChip slug={slug} /><h1>{title}</h1><p>{sub}</p></div>{p && <Outline slug={slug} plain />}</div>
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

const lines = (s: string) => s.split(/(?<=\.) /).filter(Boolean);
/** Something every trip on the page needs, like a passport, so it's said once instead of on each card. */
export function sharedHeadsUp(notes: (string | null | undefined)[]) {
  if (notes.length < 2) return null;
  const common = lines(notes[0] ?? "").filter((l) => notes.every((n) => lines(n ?? "").includes(l)));
  if (common.length) return common.join(" ");
  const most = notes.map((n) => [n, notes.filter((x) => x === n).length] as const).sort((a, b) => b[1] - a[1])[0];
  // A passport line most of them share. The odd one out keeps its own.
  return most[0] && most[1] > 1 && most[0].startsWith("Everyone needs a passport") && notes.every((n) => n?.includes("passport")) ? most[0] : null;
}
/** What's left to say on one card. */
const without = (note: string, said: string | null) => { const up = lines(said ?? ""); return lines(note).filter((l) => !up.includes(l)).join(" ") || null; };
export const HeadsUp = ({ children }: { children: ReactNode }) => <p className={css.heads}><AlertTriangle size={17} strokeWidth={2.4} aria-hidden="true" /><span>{children}</span></p>;

/** How a label reads on the card. Saved picks keep the old names. */
const TAG: Record<string, string> = { "Best fit for this crew": "Our top choice", "Easiest on the wallet": "Best value", "Another good one": "Also recommended", "One more to look at": "Also recommended", "Worth a look": "Also recommended", "Your must-play": "Your course" };

/** Every card has the same rows in the same order, so four of them line up and read across. */
export function TripCard({ tag, slug, name, start, end, avg, courses, rounds, why, ai, over = 0, writing, said, dates = [], flight, fun, on, index = 0, deal, onPick, easier, children }: {
  tag: string; slug: string; name: string; start: string; end: string; avg: number; courses: TripCourse[]; rounds: number; why: string[]; ai?: AiNote | null; /** Dollars past the budget the captain gave. Captain only. */ over?: number; writing?: boolean; /** Already said above the cards. */ said?: string | null; /** Dates still on the table. */ dates?: { start: string; end: string }[]; /** When most of them fly overnight. */ flight?: string | null; fun: FunItem[]; on?: boolean; index?: number; deal?: boolean; onPick?: () => void; /** Lets the captain trade a tough course for the easier one. */ easier?: { at: Record<string, number>; go: (swap: number, from: string) => void; /** Puts the big one back. */ undo?: { name: string; go: () => void } }; children?: ReactNode;
}) {
  const many = rounds > courses.length;
  // The passport line is already above the cards, so only say what's extra here. The full version is under Getting there.
  const note = ai?.headsUp ?? null;
  const watch = !note ? null : said?.startsWith("Everyone needs a passport") && note.startsWith("Everyone needs a passport and ") ? `You'd also need ${note.slice(30).split(". ")[0].replace(/\.$/, "")}.` : without(note, said ?? null);
  return (
    <article className={css.card} data-on={on} data-deal={deal} data-pick={!!onPick}
      // Anywhere on the card picks it. Links and buttons still do their own thing.
      onClick={onPick && ((e) => { if (!(e.target as HTMLElement).closest("a,button,summary")) onPick(); })}
      style={{ "--i": index } as React.CSSProperties}>
      <TripPhoto slug={slug} courses={courses} name={name} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 320px"><span className={css.flag}>{TAG[tag] ?? tag}</span></TripPhoto>
      <div className={css.priceRow}><span className={css.price}>{about(avg)}</span><span>a person<br />{likely(avg)}</span></div>
      {over > 0 && <p className={css.overBudget}>{about(over)} over your budget</p>}
      <p className={css.when}><b>{whenText(dates, start, end)}</b>{many ? `, ${rounds} rounds` : `, ${courses.length} ${courses.length === 1 ? "round" : "rounds"}`}</p>
      {flight && <p className={css.redeye}><MoonStar size={17} strokeWidth={2.4} aria-hidden="true" />{flight}</p>}
      <TripTags slug={slug} max={3} />
      <div className={css.pitch} aria-live="polite">{writing ? <><p className={css.mut}>Checking this one against your answers</p><i className={css.wait} /><i className={css.wait} /></> : ai && <><p>{ai.why}</p>{watch && <HeadsUp>{watch}</HeadsUp>}</>}</div>
      <ul className={css.cardRounds}>
        {courses.map((c) => <li key={c.id}><CourseName c={c} /><b>{about(c.fee)}{c.rough && <i title="Rough guess">*</i>}</b><Tough c={c} onEasier={easier && c.id in easier.at ? () => easier.go(easier.at[c.id], c.name) : undefined} /></li>)}
      </ul>
      {easier?.undo && <div className={css.undo}><button type="button" className={css.link} onClick={easier.undo.go}>Put {easier.undo.name} back</button></div>}
      <details className={css.extra}><summary>More about this trip<ChevronDown size={18} className={css.chev} aria-hidden="true" /></summary>
        <FunList items={fun} />
        <ul className={css.why}>{why.map((t) => <li key={t}>{t}</li>)}</ul>
      </details>
      <div className={css.act}>{children}</div>
    </article>
  );
}

/** What the star next to a price means. Once per page. */
export const RoughNote = ({ trips }: { trips: { courses: TripCourse[] }[] }) => trips.some((t) => t.courses.some((c) => c.rough))
  ? <p className={css.fine}>* We don&apos;t have a solid price for this one yet, so we went by similar courses nearby.</p> : null;

export const COST_NAME: Record<CostLine["kind"] | "there", string> = { golf: "Golf", stay: "Lodging", food: "Food and drinks", around: "Getting around", there: "Getting there" };

/** One airport: what it takes to get there, and the drive once you land. */
function PortInfo({ p, g, best }: { p: Port; g: Ground; best: boolean }) {
  return (
    <div className={css.port}>
      <Plane size={20} aria-hidden="true" />
      <p><b>{p.city} ({p.code})</b>{best ? "" : ", the closest airport"}<br />
        {p.small ? "It's a smaller airport, so you'll probably connect." : g.abroad ? "It has direct flights from a lot of big cities." : "It's a big airport, so you'll have plenty of flights to pick from."}<br />
        About {minutes(p.toBase)} by car to the {g.base.name} area, where you&apos;d likely stay.</p>
    </div>
  );
}

/** What's behind each line of the price. */
function More({ kind, amount, g, nights, rounds }: { kind: CostLine["kind"] | "there"; amount: number; g: Ground; nights: number; rounds: number | null }) {
  const near = (min: number) => (min < 8 ? `right by ${g.base.name}` : `about ${minutes(min)} from ${g.base.name}`);
  if (kind === "golf") return (
    <>
      <ul className={css.moreList}>{g.stops.map(({ c, min }) => <li key={c.id}><span><b>{c.name}</b><small>{c.rough ? "Rough guess at the price" : c.est ? "Our estimate" : "Published rate"}, {near(min)}{c.guest ? ". You have to stay at the resort to play it" : ""}</small></span><b>{about(c.fee)}</b></li>)}</ul>
      {rounds != null && rounds > g.stops.length && <p>That&apos;s {rounds} rounds on {g.stops.length} courses, so you&apos;d get a second crack at some of them.</p>}
      {g.stops.some((s) => s.c.est || s.c.rough) && <p>Once you pick a trip, we&apos;ll get you real prices to replace the estimates.</p>}
    </>
  );
  if (kind === "stay") return <><p><b>{g.d.stay}.</b></p><p>That&apos;s where we&apos;d start looking. It&apos;s {g.gate ? `about ${minutes(g.gate.toBase)} from ${g.gate.city} airport, or ${minutes(g.port.toBase)} from ${g.port.city}` : `about ${minutes(g.port.toBase)} from the airport`}, and your courses are about {g.stops.length > 1 ? `${minutes(Math.min(...g.stops.map((s) => s.min)))} to ${minutes(g.longest.min)}` : minutes(g.longest.min)} away.</p></>;
  if (kind === "food") return <p>Figure about {usd(Math.round(amount / (nights + 1) / 5) * 5)} a day each for meals and drinks, going by how you said you like to eat.</p>;
  if (kind === "around") return <><p>The longest drive is to <b>{g.longest.c.name}</b>, about {minutes(g.longest.min)} each way.</p><p>Plan on about {Math.max(1, Math.round(g.total / 60))} {Math.round(g.total / 60) > 1 ? "hours" : "hour"} in the car over the whole trip.{g.total > 480 ? " We'd look at a van with a driver, so nobody gets stuck behind the wheel." : ""}</p></>;
  return (
    <>
      {g.gate && <PortInfo p={g.gate} g={g} best />}
      <PortInfo p={g.port} g={g} best={!g.gate} />
      {g.d.abroad?.know && <p>{g.d.abroad.know}</p>}
    </>
  );
}

/** Every line of the price, and the total they add up to. Tap a line for what's behind it. */
export function CostList({ costs, there, thereNote, totalNote, trip, showPort }: { costs: CostLine[]; there: number; thereNote: string; totalNote: string; trip: { slug: string; courses: TripCourse[]; start: string; end: string }; /** Start with the airport details open. */ showPort?: boolean }) {
  const lines = [...costs, { kind: "there" as const, amount: there, detail: thereNote }];
  const total = lines.reduce((s, x) => s + near25(x.amount), 0), g = ground(trip.slug, trip.courses);
  const nights = parseInt(costs.find((x) => x.kind === "stay")?.detail ?? "", 10) || nightsBetween(trip.start, trip.end), rounds = parseInt(costs.find((x) => x.kind === "golf")?.detail ?? "", 10) || null;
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
export function TripDetail({ destName, destAirport, airportMin, base, costs, golfers, trip, overnight, open }: {
  trip: { slug: string; courses: TripCourse[]; start: string; end: string }; overnight: boolean; /** Dates not settled yet. */ open: boolean; destName: string; destAirport: string; airportMin: number; base: number; costs: CostLine[] | null; golfers: { id: string; name: string; homeAirport: string | null }[];
}) {
  const legs = golfers.map((g) => travel(g.homeAirport, destAirport, airportMin));
  const g = ground(trip.slug, trip.courses), into = g ? (g.gate ? `${g.gate.code} or ${g.port.code}` : g.port.code) : destAirport;
  const there = legs.length ? legs.reduce((s, l) => s + l.cost, 0) / legs.length : 0;
  return (
    <section className={css.detail} key={destName}>
      <h2>What everyone pays for {destName}</h2>
      <div className={css.detailGrid}>
        {costs && <CostList costs={costs} there={there} thereNote="Average for the group. Everyone's own number is below" totalNote="Average per person" trip={trip} showPort />}
        <div className={css.maps}>
          {g && <TripMap g={g} />}
          {!g?.abroad && golfers.some((x) => place(x.homeAirport)?.country === "US") && <RouteMap destAirport={destAirport} destName={destName} homes={golfers.map((x) => x.homeAirport)} />}
        </div>
        <div className={css.span}>
          <div className={css.tableWrap}>
            <table className={css.table}>
              <thead><tr><th>Golfer</th><th>Getting there</th><th className={css.r}>Travel</th>{costs ? costs.map((c) => <th key={c.kind} className={`${css.r} ${css.colWide}`}>{COST_NAME[c.kind]}</th>) : <th className={`${css.r} ${css.colWide}`}>Golf and lodging</th>}<th className={css.r}>All in</th></tr></thead>
              <tbody>
                {golfers.map((g, i) => {
                  const t = legs[i], p = place(g.homeAirport), when = myFlight(g.homeAirport, destAirport, trip.start, trip.end, overnight, open);
                  return (
                    <tr key={g.id}>
                      <td>{g.name}</td>
                      <td>{t.how === "unknown" || !p ? "No city yet" : <>{HOW[t.how]} {p.name}{t.how === "fly" && <small className={css.ports}>{airportsOf(p)} into {into}</small>}{when && <small className={css.ports}>{when}</small>}</>}</td>
                      <td className={css.r}>{t.cost < 25 ? "Gas" : about(t.cost)}</td>
                      {costs ? costs.map((c) => <td key={c.kind} className={`${css.r} ${css.colWide}`}>{about(c.amount)}</td>) : <td className={`${css.r} ${css.colWide}`}>{about(base)}</td>}
                      <td className={css.r}><b>{about(base + t.cost)}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={css.promise}><p><b>We&apos;ll do everything we can to get you the best price.</b> These numbers are our best estimate, so you can compare trips. Once your group chooses, we&apos;ll confirm the final price with you before anything is booked.</p>
            <p>Golf is based on posted rates, travel on how far everyone&apos;s coming, and food on how you like to eat.{costs ? " Tips, caddies and event tickets are extra." : " This vote went out before we added food, so meals and drinks are extra."}</p></div>
        </div>
      </div>
    </section>
  );
}
