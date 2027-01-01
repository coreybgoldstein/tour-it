"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Globe } from "lucide-react";
import { ANYWHERE, PLACES, STEPS, meets, type Question, type Unit } from "@/lib/group-trip/questions";
import { span, usd } from "@/lib/group-trip/format";
import type { Answers, DateWindow } from "@/lib/group-trip/types";
import { DayCalendar, RangeCalendar } from "./Calendar";
import { AnswerIcon, STEP_ICON } from "./icons";
import { Pic } from "./Reveal";
import { AirportPick, PlacePick, api } from "./ui";
import css from "./groupTrip.module.css";

export type FormGolfer = { id: string; name: string; homeAirport: string | null; handicap: number | null; canMake: Record<string, boolean>; answered?: boolean };
export type Form = { name: string; answers: Answers; windows: DateWindow[]; voteDeadline: string | null; golfers: FormGolfer[] };
type Set = (key: string, v: Answers[string], single?: boolean) => void;

const SHOW: Record<Unit, (n: number) => string> = { usd: (n) => usd(n), hours: (n) => `${n} ${n === 1 ? "hour" : "hours"}`, minutes: (n) => `${n} min` };
const TICK: Record<Unit, (n: number) => string> = { usd: (n) => (n >= 10000 ? `$${n / 1000}K` : usd(n)), hours: (n) => `${n}h`, minutes: (n) => `${n}m` };

/** Which part of the world they're planning from, going by their clock. */
export function zoneHere(): string {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  if (/^(Europe\/(London|Dublin|Belfast|Isle_of_Man|Jersey|Guernsey)|GB|Eire)$/.test(tz)) return "UKI";
  if (/^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores)|Africa\/(Casablanca|Ceuta))/.test(tz)) return "EU";
  if (/^(Canada\/|America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|Moncton|St_Johns|Montreal|Calgary))/.test(tz)) return "CAN";
  if (/^America\/(Mexico_City|Monterrey|Cancun|Tijuana|Bogota|Lima|Santiago|Sao_Paulo|Argentina|Buenos|Caracas|Panama|Costa_Rica|Jamaica|Santo_Domingo|Barbados|Guatemala)/.test(tz)) return "LATAM";
  return !tz || /^(America|US|Pacific\/Honolulu|UTC|Etc)/.test(tz) ? "US" : "ANY";
}

export const newGolfer = (): FormGolfer => ({ id: crypto.randomUUID(), name: "", homeAirport: null, handicap: null, canMake: {} });
const fullWindows = (f: Form) => f.windows.filter((w) => w.start && w.end);
const named = (f: Form) => f.golfers.filter((g) => g.name.trim());

/** Questions that make sense right now. */
const shown = (q: Question, f: Form) =>
  !meets(q.when, f.answers) ? false : q.kind === "availability" ? fullWindows(f).length > 0 && named(f).length > 0 : q.kind === "chips" && q.options === "crew" ? named(f).length > 1 : true;

function answered(q: Question, f: Form) {
  if (q.kind === "crew") return f.golfers.some((g) => g.name.trim() && g.homeAirport);
  if (q.kind === "windows") return fullWindows(f).length > 0;
  if (q.kind === "availability") return true;
  if (q.kind === "deadline") return !!f.voteDeadline;
  const v = f.answers[q.key];
  return Array.isArray(v) ? v.length > 0 : v != null && v !== "";
}

export default function SetupForm({ form, change, onSeeTrips, onRemoveGolfer, busy, status }: {
  form: Form; change: (f: Form) => void; onSeeTrips: () => void; onRemoveGolfer: (id: string) => void; busy: boolean; status: "NEW" | "SETUP" | "VOTING" | "LOCKED";
}) {
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [dir, setDir] = useState(1);
  const moved = useRef(new Set<string>());
  const timer = useRef(0);
  const [step, sub] = at;
  const s = STEPS[step], screen = s.screens[sub];
  const total = STEPS.reduce((n, x) => n + x.screens.length, 0);
  const index = STEPS.slice(0, step).reduce((n, x) => n + x.screens.length, 0) + sub;
  const last = index === total - 1;
  const all = screen.filter((q) => shown(q, form)), visible = all.filter((q) => !q.more), extra = all.filter((q) => q.more);
  // Anything already answered under "More options" shouldn't be hiding.
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const open = opened[`${at}`] ?? extra.some((q) => q.kind !== "availability" && answered(q, form));
  const fit = useFit(form);
  const started = visible.some((q) => q.kind !== "availability" && answered(q, form));

  const go = (n: [number, number], d: number) => { clearTimeout(timer.current); setDir(d); setAt(n); window.scrollTo({ top: 0 }); };
  const next = () => (last ? onSeeTrips() : go(sub < s.screens.length - 1 ? [step, sub + 1] : [step + 1, 0], 1));
  const back = () => go(sub > 0 ? [step, sub - 1] : [step - 1, STEPS[step - 1].screens.length - 1], -1);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** One tap answers it, so bring up the next question. Changing an answer later stays put. */
  const glide = (key: string) => {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const all = [...document.querySelectorAll<HTMLElement>("[data-q]")], to = all[all.findIndex((x) => x.dataset.q === key) + 1];
      to?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }, 320);
  };

  const set: Set = (key, v, single) => {
    const first = form.answers[key] == null;
    const answers = { ...form.answers };
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) delete answers[key]; else answers[key] = v;
    // A follow-up that no longer applies takes its answer with it.
    for (const q of STEPS.flatMap((x) => x.screens.flat())) {
      if (!("key" in q)) continue;
      if (!meets(q.when, answers)) delete answers[q.key];
      const had = answers[q.key];
      if (q.kind === "chips" && q.only && Array.isArray(had)) { const keep = had.filter((o) => meets(q.only![o], answers)); if (keep.length) answers[q.key] = keep; else delete answers[q.key]; }
    }
    const f = { ...form, answers };
    change(f);
    clearTimeout(timer.current);
    // Everything here is answered and that tap can't have a second part, so
    // move along. Only once per screen, so going back to edit never jumps.
    if (single && v != null && !last && !moved.current.has(`${at}`) && !extra.length && visible.every((q) => answered(q, f))) {
      moved.current.add(`${at}`);
      timer.current = window.setTimeout(next, 550);
    } else if (single && first && v != null) glide(key);
  };

  return (
    <div className={css.wizard}>
      <aside className={css.photo}>
        <Pic key={s.photo.path} path={s.photo.path} alt={`${s.photo.name}, ${s.photo.where}`} sizes="(max-width: 860px) 100vw, 42vw" priority />
        <div className={css.photoText}><h1 key={s.headline}>{s.headline}</h1><p>{s.photo.name}, {s.photo.where}</p></div>
      </aside>
      <section className={css.ask}>
        <nav className={css.progress} aria-label="Setup steps">
          {STEPS.map((x, i) => {
            const I = STEP_ICON[x.title], n = x.screens.flat().filter((q) => shown(q, form) && q.kind !== "availability");
            const must = n.filter((q) => !q.more), ok = must.filter((q) => answered(q, form)).length;
            return (
              <button key={x.title} type="button" aria-current={i === step ? "step" : undefined} data-done={ok === must.length} aria-label={`${x.title}, ${ok} of ${must.length} answered`} onClick={() => go([i, 0], i < step ? -1 : 1)}>
                <span className={css.dot}>{ok === must.length ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : <I size={18} strokeWidth={2.3} aria-hidden="true" />}</span>
                <span>{x.title}</span>
              </button>
            );
          })}
        </nav>
        {(status === "VOTING" || status === "LOCKED") && <p className={css.warn}>Your group already has trips in front of them. Changes here won&apos;t change those. To rebuild them, start over from the Trips tab.</p>}
        <div key={`${at}`} className={css.screen} data-dir={dir} onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement && e.target.type === "text" && !e.defaultPrevented) { e.preventDefault(); next(); }
        }}>
          {step === 0 && status === "NEW" && <p className={css.lead}>This takes about two minutes. Skip anything you&apos;re not sure of.</p>}
          {visible.map((q, i) => <div key={"key" in q ? q.key : q.kind + i} data-q={"key" in q ? q.key : q.kind} className={css.slot}><Field q={q} form={form} change={change} set={set} onRemoveGolfer={onRemoveGolfer} /></div>)}
          {extra.length > 0 && <div className={css.more}>
            <button type="button" aria-expanded={open} onClick={() => setOpened((o) => ({ ...o, [`${at}`]: !open }))}><ChevronDown size={22} strokeWidth={2.4} aria-hidden="true" />{open ? "Fewer options" : "More options"}<small>{open ? "" : extra.map((q) => MORE[("key" in q ? q.key : q.kind)] ?? "").filter(Boolean).join(", ")}</small></button>
            {open && extra.map((q, i) => <div key={"key" in q ? q.key : q.kind + i} data-q={"key" in q ? q.key : q.kind} className={css.slot}><Field q={q} form={form} change={change} set={set} onRemoveGolfer={onRemoveGolfer} /></div>)}
          </div>}
          {!last && <button type="button" className={`${css.link} ${css.skipHere}`} disabled={busy} onClick={onSeeTrips}>{busy ? "Finding trips" : "See my trips"}</button>}
        </div>
      </section>
      <div className={css.dock}>
        <div className={css.dockIn}>
          <button type="button" className={css.ghost} disabled={index === 0} onClick={back}><ArrowLeft size={20} aria-hidden="true" /><span className={css.wideOnly}>Back</span></button>
          <div className={css.far}>
            <p aria-live="polite">{fit ? (fit.places ? <><b key={fit.places}>{fit.places}</b> golf {fit.places === 1 ? "area fits" : "areas fit"}<span className={css.wideOnly}> so far, with {fit.courses.toLocaleString("en-US")} courses</span></> : <>Nothing fits. Try adding a place.</>) : " "}</p>
            <div className={css.meter} role="progressbar" aria-label="Setup progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1}><i style={{ width: `${((index + 1) / total) * 100}%` }} /></div>
          </div>
          {!last && <button type="button" className={`${css.link} ${css.skipAll}`} disabled={busy} onClick={onSeeTrips}>{busy ? "Finding trips" : "See my trips"}</button>}
          <button type="button" className={css.hero} data-ready={started || last} disabled={busy} onClick={next}>{last ? (busy ? "Finding trips" : "See our trips") : started ? "Next" : "Skip"}<ArrowRight size={22} strokeWidth={2.6} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}

function Field({ q, form, change, set, onRemoveGolfer }: { q: Question; form: Form; change: (f: Form) => void; set: Set; onRemoveGolfer: (id: string) => void }) {
  if (q.kind === "crew") return <Crew form={form} change={change} onRemoveGolfer={onRemoveGolfer} />;
  if (q.kind === "windows") return (
    <div className={css.q}>
      <h2 className={css.lb}>Choose your dates</h2>
      <p className={css.hint}>Add a few options if you&apos;re unsure. Your group will tell you which ones work.</p>
      <RangeCalendar windows={form.windows} onChange={(windows) => change({ ...form, windows })} />
    </div>
  );
  if (q.kind === "places") return <Places q={q} on={Array.isArray(form.answers.where) ? form.answers.where as string[] : []} set={(v) => set("where", v)} />;
  if (q.kind === "availability") return <Availability form={form} change={change} />;
  if (q.kind === "deadline") return (
    <div className={css.q}>
      <h2 className={css.lb}>{q.label}</h2><p className={css.hint}>{q.hint}</p>
      <DayCalendar value={form.voteDeadline} onChange={(voteDeadline) => change({ ...form, voteDeadline })} />
    </div>
  );
  if (q.kind === "chips") {
    const opts = (q.options === "crew" ? [...new Set(named(form).map((g) => g.name.trim()))] : q.options).filter((o) => meets(q.only?.[o], form.answers));
    const on = Array.isArray(form.answers[q.key]) ? (form.answers[q.key] as string[]) : [];
    return (
      <div className={css.q} role="group" aria-label={q.label}>
        <h2 className={css.lb}>{q.label}</h2>
        {q.hint && <p className={css.hint}>{q.hint}</p>}
        <div className={css.chips}>
          {opts.map((o) => (
            <button key={o} type="button" aria-pressed={on.includes(o)}
              onClick={() => (q.multi ? set(q.key, on.includes(o) ? on.filter((x) => x !== o) : q.solo?.includes(o) ? [o] : [...on.filter((x) => !q.solo?.includes(x)), o]) : set(q.key, on.includes(o) ? undefined : [o], true))}><AnswerIcon name={o} />{SAY[o] ?? o}</button>
          ))}
        </div>
      </div>
    );
  }
  if (q.kind === "count") {
    const v = form.answers[q.key];
    return (
      <div className={css.q} role="group" aria-label={q.label}>
        <h2 className={css.lb}>{q.label}</h2>{q.hint && <p className={css.hint}>{q.hint}</p>}
        <div className={css.counts}>{Array.from({ length: q.max - q.min + 1 }, (_, i) => q.min + i).map((n) => <button key={n} type="button" aria-pressed={v === n} onClick={() => set(q.key, v === n ? undefined : n, true)}>{n}</button>)}</div>
      </div>
    );
  }
  if (q.kind === "range") return <Slider q={q} value={form.answers[q.key]} onChange={(v) => set(q.key, v)} />;
  return (
    <div className={css.q}>
      <label className={css.lb} htmlFor={q.key}>{q.label}</label>
      {q.hint && <p className={css.hint}>{q.hint}</p>}
      {q.max && q.max > 300
        ? <textarea id={q.key} rows={3} className={css.in} maxLength={q.max} placeholder={q.placeholder} value={typeof form.answers[q.key] === "string" ? (form.answers[q.key] as string) : ""} onChange={(e) => set(q.key, e.target.value)} />
        : <input id={q.key} type="text" className={css.in} maxLength={q.max ?? 300} placeholder={q.placeholder} value={typeof form.answers[q.key] === "string" ? (form.answers[q.key] as string) : ""} onChange={(e) => set(q.key, e.target.value)} />}
    </div>
  );
}

/** How an answer reads on screen. The saved answer keeps its old name, so older trips still match. */
const SAY: Record<string, string> = {
  "Bring it on": "Yes", "If it helps": "If needed", "No thanks": "No", Whatever: "No preference", "Cheapest that works": "Best value", "Split a house": "Private house",
  "First off": "Early morning", "Play the day we land": "Play on arrival", "Land and settle in": "Settle in first", "People arrive on different days": "Staggered arrivals",
  "Caddies please": "With caddies", "Fine if it's worth it": "Happy to stay", "Skip them": "Leave them out", "One big van": "Group van",
};

/** What's behind "More options", in a word or two. */
const MORE: Record<string, string> = { played: "courses you've played", non: "non-golfers", availability: "who can't make it", must: "key people", between: "drive times", guest: "resort courses", event: "games and shows", no: "things to avoid" };

/** Counts what's left as they tap, so every answer does something you can see. */
function useFit(form: Form) {
  const [fit, setFit] = useState<{ places: number; courses: number } | null>(null);
  const ask = JSON.stringify({ answers: form.answers, homes: form.golfers.map((g) => g.homeAirport).filter(Boolean) });
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => api<{ places: number; courses: number }>("/api/group-trips/fit", { method: "POST", body: JSON.parse(ask) }).then((r) => { if (live) setFit(r); }).catch(() => {}), 250);
    return () => { live = false; clearTimeout(t); };
  }, [ask]);
  return fit;
}

/** The whole world in one list. Whoever is planning sees their own part of it first. */
export function Places({ q, on, set, compact }: { q: Extract<Question, { kind: "places" }>; on: string[]; set: (v: string[] | undefined) => void; /** Tuck other parts of the world away. */ compact?: boolean }) {
  const [groups] = useState(() => {
    const z = zoneHere(), home = PLACES.findIndex((g) => g.zone === z || (z === "LATAM" && g.zone === "CAN"));
    return home > 0 ? [PLACES[home], ...PLACES.filter((_, i) => i !== home)] : PLACES;
  });
  const [wide, setWide] = useState<string[]>([]);
  const put = (v: string[]) => set(v.length ? v : undefined), any = on.includes(ANYWHERE), picked = on.filter((x) => x !== ANYWHERE);
  return (
    <div className={css.q} role="group" aria-label={q.label || "Destinations"}>
      {q.label && <h2 className={css.lb}>{q.label}</h2>}{q.hint && <p className={css.hint}>{q.hint}</p>}
      <button type="button" className={css.anywhere} aria-pressed={any} onClick={() => put(any ? [] : [ANYWHERE])}><Globe size={26} strokeWidth={2} aria-hidden="true" /><span><b>Anywhere in the world</b><small>Our best matches, wherever they are</small></span></button>
      {groups.map((g, at) => {
        const names = g.options.map((o) => o.name), all = names.every((n) => picked.includes(n)), n = picked.filter((x) => names.includes(x)).length;
        if (compact && at > 0 && !wide.includes(g.name)) return <button key={g.name} type="button" className={css.moreWorld} onClick={() => setWide((w) => [...w, g.name])}><b>{g.name}</b><span>{n ? `${n} chosen` : ""}<ChevronDown size={20} strokeWidth={2.4} aria-hidden="true" /></span></button>;
        return (
          <div key={g.name} className={css.region} role="group" aria-label={g.name}>
            <div><h3>{g.name}</h3><button type="button" className={css.link} aria-pressed={all} onClick={() => put(all ? picked.filter((x) => !names.includes(x)) : [...new Set([...picked, ...names])])}>{all ? "Clear" : "All of it"}</button></div>
            <div className={css.chips}>
              {g.options.map((o) => (
                <button key={o.name} type="button" aria-label={o.note ? `${o.name}: ${o.note}` : undefined} aria-pressed={picked.includes(o.name)} onClick={() => put(picked.includes(o.name) ? picked.filter((x) => x !== o.name) : [...picked, o.name])}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {o.flag ? <img src={`/atlas/flags/${o.flag}.svg`} alt="" width={26} height={19} /> : <AnswerIcon name={o.name} />}<span>{o.name}{o.note && <small>{o.note}</small>}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** How much of the bar past the last number means "no limit". */
const OPEN_END = 0.18;

/** The number rides on the handle, and the scale is labeled before you touch it. */
function Slider({ q, value, onChange }: { q: Extract<Question, { kind: "range" }>; value: Answers[string]; onChange: (v: number | undefined) => void }) {
  // With hand-spaced stops the bar moves by position in the list, not by value.
  const stops = q.stops, lastStop = stops ? stops.length - 1 : 0;
  const min = stops ? 0 : q.min, max = stops ? Math.round(lastStop / (1 - OPEN_END)) : q.max;
  const at = (n: number) => (stops ? stops.reduce((best, s, i) => (Math.abs(s - n) < Math.abs(stops[best] - n) ? i : best), 0) : n);
  const none = typeof value !== "number";
  const pos = none ? max : at(value);
  const pct = (p: number) => ((p - min) / (max - min)) * 100;
  const say = none ? "No limit" : SHOW[q.unit](value);
  const move = (p: number) => {
    if (!stops) return onChange(p >= max ? undefined : p);
    if (p <= lastStop) return onChange(stops[p]);
    // Past the top number it snaps to one end or the other.
    onChange(p > (lastStop + max) / 2 ? undefined : stops[lastStop]);
  };
  return (
    <div className={css.q}>
      <label className={css.lb} htmlFor={q.key}>{q.label}</label>
      {q.hint && <p className={css.hint}>{q.hint}</p>}
      <div className={css.slider} style={{ "--p": pct(pos) } as React.CSSProperties}>
        <output className={css.bubble} htmlFor={q.key}>{say}</output>
        <input id={q.key} type="range" min={min} max={max} step={stops ? 1 : q.step} value={pos} aria-valuetext={say} onChange={(e) => move(+e.target.value)}
          onKeyDown={(e) => {
            if (!stops) return;
            const up = e.key === "ArrowRight" || e.key === "ArrowUp", down = e.key === "ArrowLeft" || e.key === "ArrowDown";
            if (none && down) { e.preventDefault(); onChange(stops[lastStop]); }
            if (!none && up && pos === lastStop) { e.preventDefault(); onChange(undefined); }
          }} />
        <div className={css.ticks}>
          {q.ticks.map((n) => <button key={n} type="button" style={{ "--t": pct(at(n)) } as React.CSSProperties} data-edge={at(n) === min ? "start" : undefined} aria-label={`Set to ${SHOW[q.unit](n)}`} onClick={() => onChange(n)}>{TICK[q.unit](n)}</button>)}
          <button type="button" style={{ "--t": 100 } as React.CSSProperties} data-edge="end" onClick={() => onChange(undefined)}>No limit</button>
        </div>
      </div>
    </div>
  );
}

function Crew({ form, change, onRemoveGolfer }: { form: Form; change: (f: Form) => void; onRemoveGolfer: (id: string) => void }) {
  const edit = (id: string, patch: Partial<FormGolfer>) => {
    const old = form.golfers.find((g) => g.id === id);
    const answers = { ...form.answers };
    // Keep "can't happen without" pointing at the same person when the name changes.
    if (old && patch.name != null && Array.isArray(answers.must)) answers.must = answers.must.map((n) => (n === old.name.trim() ? patch.name!.trim() : n)).filter(Boolean);
    change({ ...form, answers, golfers: form.golfers.map((g) => (g.id === id ? { ...g, ...patch } : g)) });
  };
  return (
    <>
      <div className={css.q}>
        <label className={css.lb} htmlFor="tripName">Name the trip</label>
        <input id="tripName" type="text" className={css.in} maxLength={60} placeholder="Spring trip" value={form.name} onChange={(e) => change({ ...form, name: e.target.value })} />
      </div>
      <div className={css.q}>
        <h2 className={css.lb}>Who&apos;s coming?</h2>
        <p className={css.hint}>Start with yourself. Your group can add their own details later.</p>
        <div className={css.crew}>
          <div className={`${css.golfer} ${css.golferHead}`} aria-hidden="true"><span>Name</span><span>Coming from</span><span /></div>
          {form.golfers.map((g, i) => {
            const who = g.name.trim() || (i === 0 ? "You" : `Golfer ${i + 1}`);
            return (
              <div key={g.id} className={css.golfer}>
                <input type="text" className={css.in} aria-label={`${who}, name`} placeholder={i === 0 ? "Your name" : "Name"} maxLength={40} value={g.name} onChange={(e) => edit(g.id, { name: e.target.value })} />
                <PlacePick value={g.homeAirport} disabled={g.answered} ariaLabel={`${who}, coming from`} onChange={(homeAirport) => edit(g.id, { homeAirport })} />
                {i === 0 ? <span /> : <button type="button" className={css.x} aria-label={`Remove ${who}`} onClick={() => onRemoveGolfer(g.id)}>&times;</button>}
                <div className={css.rowPorts}><AirportPick value={g.homeAirport} disabled={g.answered} onChange={(homeAirport) => edit(g.id, { homeAirport })} /></div>
                {g.answered && <p className={css.rowNote}>{who} already filled this in.</p>}
              </div>
            );
          })}
        </div>
        <div className={css.row} style={{ marginTop: 14 }}>
          <button type="button" className={css.ghost} disabled={form.golfers.length >= 24} onClick={() => change({ ...form, golfers: [...form.golfers, newGolfer()] })}>Add a golfer</button>
          <span className={css.mut}>{form.golfers.length} spots</span>
        </div>
      </div>
    </>
  );
}

function Availability({ form, change }: { form: Form; change: (f: Form) => void }) {
  const windows = fullWindows(form);
  const flip = (g: FormGolfer, w: string) => {
    const c = { ...g.canMake };
    if (c[w] === false) delete c[w]; else c[w] = false;
    change({ ...form, golfers: form.golfers.map((x) => (x.id === g.id ? { ...x, canMake: c } : x)) });
  };
  return (
    <div className={css.q}>
      <h2 className={css.lb}>Is anyone unavailable?</h2>
      <p className={css.hint}>Select the dates they can&apos;t make. They can also do this themselves.</p>
      <div className={css.avail}>
        {named(form).map((g) => (
          <div key={g.id}><b>{g.name}</b>
            <div className={css.chips}>{windows.map((w) => <button key={w.id} type="button" disabled={g.answered} className={css.can} aria-pressed={g.canMake[w.id] !== false} aria-label={`${g.name} can make ${span(w.start, w.end)}`} onClick={() => flip(g, w.id)}>{span(w.start, w.end)}</button>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
