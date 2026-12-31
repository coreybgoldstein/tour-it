"use client";

import type { ReactNode } from "react";
import { about, likely, span } from "@/lib/group-trip/format";
import { travel } from "@/lib/group-trip/travel";
import type { AiNote, TripCourse } from "@/lib/group-trip/types";
import { RouteMap } from "./ui";
import css from "./groupTrip.module.css";

export function Rounds({ courses }: { courses: TripCourse[] }) {
  return (
    <ul className={css.rounds}>
      {courses.map((c, i) => (
        <li key={c.id}><b>Rd {i + 1}</b><span><a href={`/courses/${c.id}`} target="_blank" rel="noreferrer">{c.name}</a></span><span>{about(c.fee)}</span></li>
      ))}
    </ul>
  );
}

export function TripCard({ tag, name, start, end, avg, courses, why, ai, on, children }: {
  tag: string; name: string; start: string; end: string; avg: number; courses: TripCourse[]; why: string[]; ai?: AiNote | null; on?: boolean; children?: ReactNode;
}) {
  return (
    <article className={`${css.card} ${on ? css.on : ""}`}>
      <div><div className={css.tag}>{tag}</div><h3>{name}</h3><div className={css.m}>{span(start, end)}, {courses.length} courses</div></div>
      <div><span className={css.price}>{about(avg)}</span> <span className={css.m}>per person</span><div className={css.m}>Likely {likely(avg)}</div></div>
      {ai && <div className={css.pitch}><p>{ai.why}</p>{ai.headsUp && <p><b>Heads up:</b> {ai.headsUp}</p>}</div>}
      <Rounds courses={courses} />
      <ul className={css.why}>{why.map((t) => <li key={t}>{t}</li>)}</ul>
      {children && <div className={css.act}>{children}</div>}
    </article>
  );
}

const HOW = { drive: "Drive from", fly: "Fly from", unknown: "" };

/** Map plus what each guy pays. Only uses home airports, never budgets. */
export function TripDetail({ destName, destAirport, airportMin, base, golfers }: {
  destName: string; destAirport: string; airportMin: number; base: number; golfers: { id: string; name: string; homeAirport: string | null }[];
}) {
  return (
    <section style={{ marginTop: 34 }}>
      <h2>What everyone pays for {destName}</h2>
      <RouteMap destAirport={destAirport} destName={destName} homes={golfers.map((g) => g.homeAirport)} />
      <div className={css.tableWrap}>
        <table className={css.table}>
          <thead><tr><th>Golfer</th><th>Getting there</th><th className={css.r}>Travel</th><th className={css.r}>All in</th></tr></thead>
          <tbody>
            {golfers.map((g) => {
              const t = travel(g.homeAirport, destAirport, airportMin);
              return (
                <tr key={g.id}><td>{g.name}</td><td>{t.how === "unknown" ? "No airport yet" : `${HOW[t.how]} ${g.homeAirport}`}</td><td className={css.r}>{about(t.cost)}</td><td className={css.r}><b>{about(base + t.cost)}</b></td></tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={`${css.mut} ${css.sm}`} style={{ marginTop: 14, maxWidth: "70ch" }}>
        These are ballparks to get you close, not quotes. They cover golf at peak-season public rates, lodging, travel and local gas. Travel is estimated from distance, not live fares. Food, tips and caddies are extra.
      </p>
    </section>
  );
}
