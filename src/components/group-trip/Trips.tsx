"use client";

import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { about, likely, span } from "@/lib/group-trip/format";
import { tripPhoto } from "@/lib/group-trip/photos";
import { travel } from "@/lib/group-trip/travel";
import type { AiNote, TripCourse } from "@/lib/group-trip/types";
import { FunIcon, TripTags } from "./icons";
import { Pic } from "./Reveal";
import { RouteMap } from "./ui";
import css from "./groupTrip.module.css";

export type FunItem = { kind: string; text: string; wanted: boolean; checkDates: boolean };

export function Rounds({ courses }: { courses: TripCourse[] }) {
  return (
    <ul className={css.rounds}>
      {courses.map((c) => <li key={c.id}><span><a href={`/courses/${c.id}`} target="_blank" rel="noreferrer">{c.name}</a></span><span>{about(c.fee)}</span></li>)}
    </ul>
  );
}

export function TripPhoto({ slug, courses, name, children, sizes }: { slug: string; courses: TripCourse[]; name: string; children?: ReactNode; sizes: string }) {
  const p = tripPhoto(slug, courses);
  return (
    <div className={css.shot}>
      {p && <Pic path={p.path} alt={p.name} sizes={sizes} />}
      {children}
      <div className={css.shotText}><h3>{name}</h3>{p && <span>{p.name}</span>}</div>
    </div>
  );
}

export function FunList({ items }: { items: FunItem[] }) {
  if (!items.length) return null;
  return (
    <>
      <h4>While you&apos;re there</h4>
      <ul className={css.fun}>{items.map((x) => <li key={x.text} data-wanted={x.wanted}><FunIcon kind={x.kind} /><span>{x.text}</span></li>)}</ul>
      {items.some((x) => x.checkDates) && <p className={css.fine}>In season then. Check the schedule for your dates.</p>}
    </>
  );
}

export function TripCard({ tag, slug, name, start, end, avg, courses, rounds, why, ai, fun, on, index = 0, deal, children }: {
  tag: string; slug: string; name: string; start: string; end: string; avg: number; courses: TripCourse[]; rounds: number; why: string[]; ai?: AiNote | null; fun: FunItem[]; on?: boolean; index?: number; deal?: boolean; children?: ReactNode;
}) {
  return (
    <article className={css.card} data-on={on} data-deal={deal} style={{ "--i": index } as React.CSSProperties}>
      <TripPhoto slug={slug} courses={courses} name={name} sizes="(max-width: 900px) 100vw, 400px"><span className={css.flag}>{tag}</span></TripPhoto>
      <TripTags slug={slug} />
      <div className={css.priceRow}><span className={css.price}>{about(avg)}</span><span>per person<br />likely {likely(avg)}</span></div>
      <div className={css.pitch}>{ai && <><p>{ai.why}</p>{ai.headsUp && <p className={css.heads}><AlertTriangle size={18} strokeWidth={2.4} aria-hidden="true" /><span>{ai.headsUp}</span></p>}</>}</div>
      <div><h4>{span(start, end)}{rounds > courses.length ? `, ${rounds} rounds on ${courses.length} courses` : `, ${courses.length} ${courses.length === 1 ? "round" : "rounds"}`}</h4><Rounds courses={courses} /></div>
      <div><FunList items={fun} /></div>
      <ul className={css.why}>{why.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className={css.act}>{children}</div>
    </article>
  );
}

const HOW = { drive: "Drive from", fly: "Fly from", unknown: "" };

/** Map plus what each person pays. Only uses home airports, never budgets. */
export function TripDetail({ destName, destAirport, airportMin, base, golfers }: {
  destName: string; destAirport: string; airportMin: number; base: number; golfers: { id: string; name: string; homeAirport: string | null }[];
}) {
  return (
    <section className={css.detail}>
      <h2>What everyone pays for {destName}</h2>
      <div className={css.detailGrid}>
        <RouteMap destAirport={destAirport} destName={destName} homes={golfers.map((g) => g.homeAirport)} />
        <div>
          <div className={css.tableWrap}>
            <table className={css.table}>
              <thead><tr><th>Golfer</th><th>Getting there</th><th className={css.r}>Travel</th><th className={css.r}>All in</th></tr></thead>
              <tbody>
                {golfers.map((g) => {
                  const t = travel(g.homeAirport, destAirport, airportMin);
                  return <tr key={g.id}><td>{g.name}</td><td>{t.how === "unknown" ? "No airport yet" : `${HOW[t.how]} ${g.homeAirport}`}</td><td className={css.r}>{t.cost < 25 ? "Gas" : about(t.cost)}</td><td className={css.r}><b>{about(base + t.cost)}</b></td></tr>;
                })}
              </tbody>
            </table>
          </div>
          <p className={css.fine}>These are ballparks to get you close, not quotes. They cover golf at peak-season public rates, lodging, travel and local gas. Travel is estimated from distance, not live fares. Food, tips, caddies and anything off the course are extra.</p>
        </div>
      </div>
    </section>
  );
}
