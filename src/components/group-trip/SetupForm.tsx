"use client";

import { useState } from "react";
import { STEPS, type Question } from "@/lib/group-trip/questions";
import { span, usd } from "@/lib/group-trip/format";
import type { Answers, DateWindow } from "@/lib/group-trip/types";
import { AirportPick, HandicapInput } from "./ui";
import css from "./groupTrip.module.css";

export type FormGolfer = { id: string; name: string; homeAirport: string | null; handicap: number | null; canMake: Record<string, boolean>; answered?: boolean };
export type Form = { name: string; answers: Answers; windows: DateWindow[]; voteDeadline: string | null; golfers: FormGolfer[] };

const UNIT = { usd: (n: number) => usd(n), rounds: (n: number) => `${n} rounds`, hours: (n: number) => `${n} ${n === 1 ? "hour" : "hours"}`, minutes: (n: number) => `${n} minutes` };

export const newGolfer = (): FormGolfer => ({ id: crypto.randomUUID(), name: "", homeAirport: null, handicap: null, canMake: {} });
export const newWindow = (): DateWindow => ({ id: crypto.randomUUID(), start: "", end: "" });

function answered(q: Question, f: Form) {
  if (q.kind === "crew") return f.golfers.some((g) => g.name.trim() && g.homeAirport);
  if (q.kind === "windows") return f.windows.some((w) => w.start && w.end);
  if (q.kind === "deadline") return !!f.voteDeadline;
  const v = f.answers[q.key];
  return Array.isArray(v) ? v.length > 0 : v != null && v !== "";
}

export default function SetupForm({ form, change, onSeeTrips, onRemoveGolfer, busy, status }: {
  form: Form; change: (f: Form) => void; onSeeTrips: () => void; onRemoveGolfer: (id: string) => void; busy: boolean; status: "NEW" | "SETUP" | "VOTING" | "LOCKED";
}) {
  const [step, setStep] = useState(0);
  const at = STEPS[step];
  const setAnswer = (key: string, v: Answers[string]) => {
    const answers = { ...form.answers };
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) delete answers[key]; else answers[key] = v;
    change({ ...form, answers });
  };
  const go = (i: number) => { setStep(i); window.scrollTo({ top: 0 }); };

  return (
    <>
      <h1>{status === "NEW" ? "Tell us about the trip" : form.name || "Your trip"}</h1>
      <p className={css.lead}>Only your name is needed to start. The more you answer, the better the matches.</p>
      {(status === "VOTING" || status === "LOCKED") && <p className={css.warn}>Your group already has trips in front of them. Changes here won&apos;t change those three. To rebuild them, start over from the Trips tab.</p>}
      <div className={css.set}>
        <div className={css.steps} role="group" aria-label="Setup steps">
          {STEPS.map((s, i) => (
            <button key={s.title} type="button" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <span>{s.title}</span><i>{s.questions.filter((q) => answered(q, form)).length}/{s.questions.length}</i>
            </button>
          ))}
        </div>
        <section>
          <h2>{at.title}</h2>
          {at.questions.map((q, i) => <Field key={"key" in q ? q.key : q.kind + i} q={q} form={form} change={change} setAnswer={setAnswer} onRemoveGolfer={onRemoveGolfer} />)}
          <div className={css.foot}>
            <span className={`${css.mut} ${css.sm}`}>Skip anything you don&apos;t know yet.</span>
            <div className={css.row}>
              {step < STEPS.length - 1 && <button type="button" className={css.ghost} disabled={busy} onClick={onSeeTrips}>{busy ? "Finding trips" : "See trips now"}</button>}
              {step < STEPS.length - 1
                ? <button type="button" className={css.btn} onClick={() => go(step + 1)}>Next: {STEPS[step + 1].title}</button>
                : <button type="button" className={css.btn} disabled={busy} onClick={onSeeTrips}>{busy ? "Finding trips" : "Find our trips"}</button>}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function Field({ q, form, change, setAnswer, onRemoveGolfer }: {
  q: Question; form: Form; change: (f: Form) => void; setAnswer: (k: string, v: Answers[string]) => void; onRemoveGolfer: (id: string) => void;
}) {
  if (q.kind === "crew") return <Crew form={form} change={change} onRemoveGolfer={onRemoveGolfer} />;
  if (q.kind === "windows") return <Windows form={form} change={change} />;
  if (q.kind === "deadline") return (
    <div className={css.q}>
      <label className={css.lb} htmlFor="deadline">{q.label}</label>
      <p className={css.hint}>{q.hint}</p>
      <input id="deadline" type="date" className={css.in} style={{ maxWidth: 260, marginTop: 10 }} value={form.voteDeadline ?? ""} onChange={(e) => change({ ...form, voteDeadline: e.target.value || null })} />
    </div>
  );
  const later = q.booking && <span className={css.later}>For booking, won&apos;t change matches</span>;
  if (q.kind === "chips") {
    const opts = q.options === "crew" ? [...new Set(form.golfers.map((g) => g.name.trim()).filter(Boolean))] : q.options;
    if (!opts.length) return null;
    const on = Array.isArray(form.answers[q.key]) ? (form.answers[q.key] as string[]) : [];
    return (
      <div className={css.q} role="group" aria-label={q.label}>
        <span className={css.lb}>{q.label}{later}</span>
        {q.hint && <p className={css.hint}>{q.hint}</p>}
        <div className={css.chips}>
          {opts.map((o) => (
            <button key={o} type="button" aria-pressed={on.includes(o)}
              onClick={() => setAnswer(q.key, on.includes(o) ? on.filter((x) => x !== o) : q.multi ? [...on, o] : [o])}>{o}</button>
          ))}
        </div>
      </div>
    );
  }
  if (q.kind === "range") {
    const v = form.answers[q.key];
    const set = typeof v === "number";
    return (
      <div className={css.q}>
        <label className={css.lb} htmlFor={q.key}>{q.label}: {set ? UNIT[q.unit](v) : q.key === "rounds" ? "3 rounds unless you say so" : "no limit set"}</label>
        {q.hint && <p className={css.hint}>{q.hint}</p>}
        <input id={q.key} type="range" className={`${css.range} ${set ? "" : css.unset}`} min={q.min} max={q.max} step={q.step} value={set ? v : q.start}
          aria-valuetext={set ? UNIT[q.unit](v) : "Not set"}
          onChange={(e) => setAnswer(q.key, +e.target.value)} onClick={(e) => { if (!set) setAnswer(q.key, +e.currentTarget.value); }} />
        {set && <button type="button" className={`${css.link} ${css.sm}`} onClick={() => setAnswer(q.key, undefined)}>Clear</button>}
      </div>
    );
  }
  return (
    <div className={css.q}>
      <label className={css.lb} htmlFor={q.key}>{q.label}{later}</label>
      {q.hint && <p className={css.hint}>{q.hint}</p>}
      <input id={q.key} className={css.in} style={{ marginTop: 10 }} maxLength={300} placeholder={q.placeholder} value={typeof form.answers[q.key] === "string" ? (form.answers[q.key] as string) : ""}
        onChange={(e) => setAnswer(q.key, e.target.value)} />
    </div>
  );
}

function Crew({ form, change, onRemoveGolfer }: { form: Form; change: (f: Form) => void; onRemoveGolfer: (id: string) => void }) {
  const edit = (id: string, patch: Partial<FormGolfer>) => {
    const old = form.golfers.find((g) => g.id === id);
    const answers = { ...form.answers };
    // Keep "can't happen without" pointing at the same guy when his name changes.
    if (old && patch.name != null && Array.isArray(answers.must)) answers.must = answers.must.map((n) => (n === old.name.trim() ? patch.name!.trim() : n)).filter(Boolean);
    change({ ...form, answers, golfers: form.golfers.map((g) => (g.id === id ? { ...g, ...patch } : g)) });
  };
  const windows = form.windows.filter((w) => w.start && w.end);
  return (
    <div className={css.q}>
      <label className={css.lb} htmlFor="tripName">Trip name</label>
      <input id="tripName" className={css.in} style={{ margin: "10px 0 24px" }} maxLength={60} placeholder="Spring trip" value={form.name} onChange={(e) => change({ ...form, name: e.target.value })} />
      <span className={css.lb}>Who&apos;s in?</span>
      <p className={css.hint}>Put yourself first. Everyone can fill in their own row from the group link, so blanks are fine.</p>
      <div className={css.crew}>
        <div className={`${css.golfer} ${css.golferHead}`} aria-hidden="true"><span>Name</span><span>Flying from</span><span>Handicap</span><span /></div>
        {form.golfers.map((g, i) => {
          const who = g.name.trim() || (i === 0 ? "You" : `Golfer ${i + 1}`);
          return (
            <div key={g.id} className={css.golfer}>
              <input className={css.in} aria-label={`${who}, name`} placeholder={i === 0 ? "Your name" : "Name"} maxLength={40} value={g.name} onChange={(e) => edit(g.id, { name: e.target.value })} />
              <AirportPick value={g.homeAirport} disabled={g.answered} ariaLabel={`${who}, flying from`} onChange={(homeAirport) => edit(g.id, { homeAirport })} />
              <HandicapInput value={g.handicap} disabled={g.answered} ariaLabel={`${who}, handicap`} onChange={(handicap) => edit(g.id, { handicap })} />
              {i === 0 ? <span /> : <button type="button" className={css.x} aria-label={`Remove ${who}`} onClick={() => onRemoveGolfer(g.id)}>&times;</button>}
              {g.answered ? <div className={css.can}>{who} already filled this in.</div> : windows.length > 0 && (
                <div className={css.can}><span>Can make</span>
                  {windows.map((w) => (
                    <button key={w.id} type="button" aria-pressed={g.canMake[w.id] !== false} aria-label={`${who} can make ${span(w.start, w.end)}`}
                      onClick={() => { const c = { ...g.canMake }; if (c[w.id] === false) delete c[w.id]; else c[w.id] = false; edit(g.id, { canMake: c }); }}>{span(w.start, w.end)}</button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className={css.row} style={{ marginTop: 14 }}>
        <button type="button" className={css.ghost} disabled={form.golfers.length >= 24} onClick={() => change({ ...form, golfers: [...form.golfers, newGolfer()] })}>Add a golfer</button>
        <span className={`${css.mut} ${css.sm}`}>{form.golfers.length} in the group</span>
      </div>
    </div>
  );
}

function Windows({ form, change }: { form: Form; change: (f: Form) => void }) {
  const edit = (id: string, patch: Partial<DateWindow>) => change({ ...form, windows: form.windows.map((w) => (w.id === id ? { ...w, ...patch } : w)) });
  return (
    <div className={css.q}>
      <span className={css.lb}>When could it happen?</span>
      <p className={css.hint}>Give the group a few choices. We price every one and show who can make it. No dates yet? Skip it.</p>
      {form.windows.map((w, i) => (
        <div key={w.id}>
          <div className={css.dates}>
            <input type="date" className={css.in} aria-label={`Dates ${i + 1}, first day`} value={w.start} onChange={(e) => edit(w.id, { start: e.target.value })} />
            <input type="date" className={css.in} aria-label={`Dates ${i + 1}, last day`} min={w.start || undefined} value={w.end} onChange={(e) => edit(w.id, { end: e.target.value })} />
            <button type="button" className={css.x} aria-label={`Remove dates ${i + 1}`} onClick={() => change({ ...form, windows: form.windows.filter((x) => x.id !== w.id) })}>&times;</button>
          </div>
          {w.start && w.end && w.end < w.start && <p className={`${css.err} ${css.sm}`}>The last day is before the first day.</p>}
        </div>
      ))}
      {form.windows.length < 6 && <button type="button" className={css.ghost} style={{ marginTop: 12 }} onClick={() => change({ ...form, windows: [...form.windows, newWindow()] })}>Add dates</button>}
    </div>
  );
}
