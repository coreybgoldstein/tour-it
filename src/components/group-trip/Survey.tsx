"use client";

import { ArrowRight, Minus, Plus, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { day, span } from "@/lib/group-trip/format";
import { shiftDay, todayIn } from "@/lib/group-trip/deadline";
import { ANYWHERE, QUESTIONS, type Question } from "@/lib/group-trip/questions";
import type { CaptainTrip, Survey } from "@/lib/group-trip/types";
import { RangeCalendar } from "./Calendar";
import { AnswerIcon } from "./icons";
import { Places, type Form } from "./SetupForm";
import css from "./groupTrip.module.css";

const ask = <K extends Question["kind"]>(key: string) => QUESTIONS.find((q) => "key" in q && q.key === key) as Extract<Question, { kind: K }>;
const WHERE = ask<"places">("where"), PRIO = ask<"chips">("prio"), LEVEL = ask<"chips">("level");
const long = (d: string) => day(d, { weekday: "long", month: "long", day: "numeric" });

/** The captain's start. Just enough to send the link. Everyone answers for themselves after that. */
export function StartForm({ form, change, email, setEmail, size, setSize, days, setDays, busy, onStart, onSolo }: {
  form: Form; change: (f: Form) => void; email: string; setEmail: (e: string) => void; size: number; setSize: (n: number) => void; days: number; setDays: (n: number) => void; busy: boolean; onStart: () => void; onSolo: () => void;
}) {
  const me = form.golfers[0], around = [form.answers.mustPlay, ...(Array.isArray(form.answers.where) ? form.answers.where : [])].filter(Boolean).join(", ");
  const rounds = typeof form.answers.rounds === "number" ? form.answers.rounds : 0;
  return (
    <div className={css.start}>
      <h1>Start your trip</h1>
      <p className={css.lead}>Share the essentials. Your group will tell us the rest.</p>
      {around && <p className={css.around}><span>Planning around <b>{around}</b></span><button type="button" className={css.link} onClick={() => { const a = { ...form.answers }; delete a.mustPlay; delete a.where; change({ ...form, answers: a }); }}>Let the group decide</button></p>}
      <div className={css.startTwo}>
        <div className={css.q}><label className={css.lb} htmlFor="tripName">Trip name</label><input id="tripName" type="text" className={css.in} maxLength={60} placeholder="Spring golf trip" value={form.name} onChange={(e) => change({ ...form, name: e.target.value })} /></div>
        <div className={css.q}><label className={css.lb} htmlFor="myName">Your name</label><input id="myName" type="text" required className={css.in} maxLength={40} autoComplete="given-name" value={me.name} onChange={(e) => change({ ...form, golfers: form.golfers.map((g, i) => (i ? g : { ...g, name: e.target.value })) })} /></div>
        <div className={css.q}><label className={css.lb} htmlFor="myEmail">Your email</label><input id="myEmail" type="email" inputMode="email" className={css.in} maxLength={190} autoComplete="email" placeholder="you@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} /><p className={css.hint}>We&apos;ll send your private trip link here. Your group never sees it.</p></div>
      </div>
      <div className={css.q} role="group" aria-label="How many golfers?">
        <h2 className={css.lb}>How many golfers?</h2><p className={css.hint}>Including you. An estimate is fine.</p>
        <div className={css.stepper}>
          <button type="button" aria-label="One fewer" disabled={size <= 2} onClick={() => setSize(size - 1)}><Minus size={24} strokeWidth={2.6} aria-hidden="true" /></button>
          <output aria-live="polite">{size}</output>
          <button type="button" aria-label="One more" disabled={size >= 24} onClick={() => setSize(size + 1)}><Plus size={24} strokeWidth={2.6} aria-hidden="true" /></button>
        </div>
      </div>
      <div className={css.q}>
        <h2 className={css.lb}>Possible dates</h2><p className={css.hint}>Add a few options. Your group will tell you which ones work and can suggest others.</p>
        <RangeCalendar windows={form.windows} onChange={(windows) => change({ ...form, windows })} />
      </div>
      <div className={css.q} role="group" aria-label="How many rounds?">
        <h2 className={css.lb}>How many rounds?</h2><p className={css.hint}>We&apos;ll plan on three if you&apos;re not sure.</p>
        <div className={css.counts}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <button key={n} type="button" aria-pressed={rounds === n} onClick={() => { const a = { ...form.answers }; if (rounds === n) delete a.rounds; else a.rounds = n; change({ ...form, answers: a }); }}>{n}</button>)}</div>
      </div>
      <div className={css.q} role="group" aria-label="When should everyone reply by?">
        <h2 className={css.lb}>When should everyone reply by?</h2>
        <div className={css.chips}>{[3, 5, 7, 14].map((n) => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{day(shiftDay(todayIn(), n), { weekday: "short", month: "short", day: "numeric" })}</button>)}</div>
      </div>
      <button type="button" className={`${css.link} ${css.solo}`} onClick={onSolo}>I know everyone&apos;s details and will answer for the group</button>
      <div className={css.dock} data-hero="true"><div className={css.dockIn}><p className={css.wideOnly}>Next, you&apos;ll share one link with your group.</p><button type="button" className={css.hero} data-ready="true" disabled={busy} onClick={onStart}>{busy ? "Creating your trip" : "Invite your group"}<ArrowRight size={22} strokeWidth={2.6} aria-hidden="true" /></button></div></div>
    </div>
  );
}

const Chips = ({ q, on, pick }: { q: Extract<Question, { kind: "chips" }>; on: string[]; pick: (o: string) => void }) => (
  <div className={css.chips}>{(q.options as string[]).map((o) => <button key={o} type="button" aria-pressed={on.includes(o)} onClick={() => pick(o)}><AnswerIcon name={o} />{o}</button>)}</div>
);

/** What each golfer wants, once we know who they are and when they're free. */
export function Wants({ s, set, askWhere, n, head }: { s: Survey; set: (p: Partial<Survey>) => void; askWhere: boolean; n: number; head: (n: number, title: string, done: boolean, note?: string) => React.ReactNode }) {
  const at = askWhere ? n : n - 1;
  return (
    <>
      {askWhere && <section id="where" className={css.step}>
        {head(n, "Where would you like to play?", s.where.length > 0)}
        <Places q={{ ...WHERE, label: "", hint: "Choose as many as you like." }} on={s.where} set={(v) => set({ where: (v ?? []).includes(ANYWHERE) && !s.where.includes(ANYWHERE) ? [ANYWHERE] : (v ?? []).filter((x) => x !== ANYWHERE || (v ?? []).length === 1) })} compact />
      </section>}
      <section id="prio" className={css.step}>
        {head(at + 1, PRIO.label, s.prio.length > 0)}
        <p className={css.hint}>Choose up to three.</p>
        <Chips q={PRIO} on={s.prio} pick={(o) => set({ prio: s.prio.includes(o) ? s.prio.filter((x) => x !== o) : [...s.prio, o].slice(-3) })} />
      </section>
      <section id="level" className={css.step}>
        {head(at + 2, "How would you describe your game?", s.level.length > 0)}
        <Chips q={LEVEL} on={s.level} pick={(o) => set({ level: s.level.includes(o) ? [] : [o] })} />
      </section>
      <section id="food" className={css.step}>
        {head(0, "Any food allergies or diets?", false, "Optional")}
        <p className={css.hint}>Shared with your captain and the golf company, without your name.</p>
        <input type="text" className={css.in} aria-label="Food allergies or diets" maxLength={160} placeholder="Example: dairy allergy" value={s.food} onChange={(e) => set({ food: e.target.value })} />
      </section>
    </>
  );
}

const Tally = ({ title, rows, of }: { title: string; rows: { name: string; n: number }[]; of: number }) => rows.length ? (
  <section><h3>{title}</h3>{rows.slice(0, 5).map((r) => <div key={r.name} className={css.tallyRow}><div className={`${css.row} ${css.between}`}><b>{r.name}</b><span>{r.n}</span></div><div className={css.bar}><i style={{ width: `${(r.n / Math.max(1, of)) * 100}%` }} /></div></div>)}</section>
) : null;

/** The captain's page while answers come in. */
export function Replies({ trip, link, busy, onShare, onTrips, onCopy, onCaptainLink }: {
  trip: CaptainTrip; link: string; busy: boolean; onShare: (text: string) => void; onTrips: () => void; onCopy: () => void; onCaptainLink: () => void;
}) {
  const s = trip.survey!, [copied, setCopied] = useState(false), left = s.size - s.replies, mine = trip.golfers.find((g) => g.isCaptain);
  const by = s.by ? ` by ${long(s.by)}` : "", late = !!s.by && s.by < todayIn();
  const invite = `${trip.name}: please share your dates, budget and preferences${late ? "" : by} so we can plan the right trip. Your budget stays private, and it takes about a minute.\n${link}`;
  const again = `${trip.name}: ${s.replies} of ${s.size} have replied. If you haven't yet, please share your dates, budget and preferences${late ? " when you can" : by}.\n${link}`;
  const enough = s.replies >= Math.ceil(s.size / 2), all = left <= 0;
  const see = <button type="button" className={enough ? css.btn : css.ghost} disabled={busy || !s.replies} onClick={onTrips}>See recommended trips<ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" /></button>;
  const share = <button type="button" className={enough ? css.ghost : css.btn} onClick={() => onShare(s.replies > 1 ? again : invite)}><Send size={18} strokeWidth={2.4} aria-hidden="true" />{s.replies > 1 ? "Send a reminder" : "Share the link"}</button>;
  return (
    <>
      <h1>{all ? "Everyone has replied" : s.replies ? `${s.replies} of ${s.size} ${s.replies === 1 ? "has" : "have"} replied` : "Invite your group"}</h1>
      <p className={css.lead}>{all ? "Your recommended trips are ready to review." : s.replies ? `${late ? `Replies were due ${long(s.by!)}.` : s.by ? `Replies are due ${long(s.by)}.` : ""} ${enough ? "You have enough to see your trips, or you can wait for the rest." : "The more replies, the better the match."}` : "Share one link. Each golfer tells us their dates, budget and preferences, and we select trips to suit the group."}</p>
      <div className={css.bar} style={{ maxWidth: 620, marginTop: 18 }} role="progressbar" aria-label="Replies" aria-valuemin={0} aria-valuemax={s.size} aria-valuenow={s.replies}><i style={{ width: `${Math.min(100, (s.replies / s.size) * 100)}%` }} /></div>
      <div className={css.replyActs}>{enough ? <>{see}{!all && share}</> : <>{share}{s.replies > 0 && see}</>}{!mine?.answered && <Link className={css.ghost} href={`/t/${trip.slug}`}>Add your own answers</Link>}</div>
      <div className={css.links}>
        <input className={css.in} readOnly aria-label="Group link" value={link} onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className={css.ghost} onClick={() => { onCopy(); setCopied(true); }}>{copied ? "Copied" : "Copy group link"}</button>
        <button type="button" className={css.ghost} title="Run the trip from another phone or computer. Keep it to yourself." onClick={onCaptainLink}>Copy captain link</button>
      </div>
      {s.replies > 0 && <div className={css.tallies}>
        {trip.dates.length > 0 && <section><h3>Dates</h3>{[...trip.dates].sort((a, b) => b.yes.length - a.yes.length).map((w) => <div key={w.id} className={css.tallyRow}><div className={`${css.row} ${css.between}`}><b>{span(w.start, w.end)}</b><span>{w.yes.length} can go</span></div><div className={css.bar}><i style={{ width: `${(w.yes.length / s.size) * 100}%` }} /></div>{w.no.length > 0 && <small>Not available: {w.no.join(", ")}</small>}</div>)}</section>}
        <Tally title="Destinations" rows={s.where} of={s.replies} />
        <Tally title="What matters most" rows={s.prio} of={s.replies} />
        <Tally title="Level of play" rows={s.level} of={s.replies} />
        <section><h3>Budgets</h3><p>{trip.budgetsIn ? `${trip.budgetsIn} of ${s.replies} shared a private budget. ${trip.budgetsIn >= 3 ? "We plan around an amount most of your group can meet, and never show anyone's number." : "We'll plan around them once three are in, and never show anyone's number."}` : "No budgets yet. Each one stays private."}</p></section>
        {s.food.length > 0 && <section><h3>Food allergies and diets</h3><ul>{s.food.map((f, i) => <li key={i}>{f}</li>)}</ul></section>}
      </div>}
    </>
  );
}
