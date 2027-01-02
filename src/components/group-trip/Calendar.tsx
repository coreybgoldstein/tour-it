"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { day, nightsBetween, span } from "@/lib/group-trip/format";
import type { DateWindow } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const today = () => { const n = new Date(); return iso(n.getFullYear(), n.getMonth(), n.getDate()); };
const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

function Months({ first, cell }: { first?: string; cell: (date: string) => { className: string; pressed?: boolean; onClick: () => void; onEnter?: () => void } }) {
  const now = new Date();
  const base = first ? new Date(first + "T12:00:00") : now;
  const min = now.getFullYear() * 12 + now.getMonth();
  const [at, setAt] = useState(Math.max(min, base.getFullYear() * 12 + base.getMonth()));
  const t = today();
  const move = (n: number) => { setAt((x) => Math.max(min, x + n)); };
  return (
    <div className={css.cal}>
      <button type="button" className={css.calNav} data-side="left" aria-label="Earlier months" disabled={at <= min} onClick={() => move(-1)}><ChevronLeft size={22} /></button>
      <button type="button" className={css.calNav} data-side="right" aria-label="Later months" onClick={() => move(1)}><ChevronRight size={22} /></button>
      {[at, at + 1].map((n) => {
        const y = Math.floor(n / 12), m = n % 12, count = new Date(y, m + 1, 0).getDate(), lead = new Date(y, m, 1).getDay();
        const title = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
        return (
          <div key={n} className={css.month} role="group" aria-label={title}>
            <h3>{title}</h3>
            <div className={css.grid}>
              {DAYS.map((d, i) => <span key={i} className={css.dow} aria-hidden="true">{d}</span>)}
              {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
              {Array.from({ length: count }, (_, i) => {
                const date = iso(y, m, i + 1), c = cell(date);
                return (
                  <button key={date} type="button" disabled={date < t} className={c.className} aria-pressed={c.pressed} aria-label={day(date, { weekday: "long", month: "long", day: "numeric" })}
                    onClick={c.onClick} onMouseEnter={c.onEnter} onFocus={c.onEnter}>{i + 1}</button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Tap the first day, tap the last day. It stays open so you can add more. */
export function RangeCalendar({ windows, near, onChange }: { windows: DateWindow[]; /** Open on this month when nothing is picked yet. */ near?: string; onChange: (w: DateWindow[]) => void }) {
  const [from, setFrom] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const done = windows.filter((w) => w.start && w.end);
  const full = done.length >= 6;
  const tap = (d: string) => {
    if (!from) { if (!full) { setFrom(d); setOver(d); } return; }
    if (d === from) { setFrom(null); return; }
    const [start, end] = d < from ? [d, from] : [from, d];
    if (!done.some((w) => w.start === start && w.end === end)) onChange([...done, { id: crypto.randomUUID(), start, end }]);
    setFrom(null); setOver(null);
  };
  const lo = from && over ? (over < from ? over : from) : from, hi = from && over ? (over < from ? from : over) : from;
  return (
    <>
      <p className={css.calHelp} role="status">
        {from ? <>Starting <b>{day(from, { weekday: "short", month: "short", day: "numeric" })}</b>. Now tap the day you&apos;d get back.</> : full ? "That's six options, plenty for a vote." : done.length ? "Got it. Tap two more days to add another option." : "Tap the day you'd leave home, then the day you'd get back."}
      </p>
      <Months first={done[0]?.start ?? near} cell={(d) => {
        const w = done.find((x) => d >= x.start && d <= x.end);
        const live = !!from && d >= lo! && d <= hi!;
        const cls = [css.day];
        if (w) cls.push(css.inRange, d === w.start ? css.rangeStart : "", d === w.end ? css.rangeEnd : "");
        if (live) cls.push(css.live, d === lo ? css.rangeStart : "", d === hi ? css.rangeEnd : "");
        return { className: cls.join(" "), pressed: !!w || live, onClick: () => tap(d), onEnter: from ? () => setOver(d) : undefined };
      }} />
      {done.length > 0 && (
        <ul className={css.picked}>
          {done.map((w) => {
            const n = nightsBetween(w.start, w.end);
            return <li key={w.id}><b>{span(w.start, w.end)}</b><span>{n} {n === 1 ? "night" : "nights"}</span><button type="button" aria-label={`Remove ${span(w.start, w.end)}`} onClick={() => onChange(done.filter((x) => x.id !== w.id))}>&times;</button></li>;
          })}
        </ul>
      )}
    </>
  );
}

export function DayCalendar({ value, onChange }: { value: string | null; onChange: (d: string | null) => void }) {
  return (
    <>
      <p className={css.calHelp}>{value ? <>Vote by <b>{day(value, { weekday: "long", month: "long", day: "numeric" })}</b>. <button type="button" className={css.link} onClick={() => onChange(null)}>Clear</button></> : "Tap a day, or skip it."}</p>
      <Months first={value ?? undefined} cell={(d) => ({ className: `${css.day} ${d === value ? `${css.inRange} ${css.rangeStart} ${css.rangeEnd}` : ""}`, pressed: d === value, onClick: () => onChange(d === value ? null : d) })} />
    </>
  );
}
