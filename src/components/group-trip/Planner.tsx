"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { about, day, span } from "@/lib/group-trip/format";
import type { CaptainTrip, TripPick } from "@/lib/group-trip/types";
import SetupForm, { newGolfer, newWindow, type Form } from "./SetupForm";
import { TripCard, TripDetail, Rounds } from "./Trips";
import { ConfirmSheet, Shell, api, copyText, message } from "./ui";
import css from "./groupTrip.module.css";

type Tab = "setup" | "trips" | "group";
type Matches = { picks: TripPick[]; compared: number; destinations: number; mustPlayMissing: boolean; ai: boolean; summary: string };
type Confirm = { title: string; text: string; yes: string; run: () => void };

const DRAFT = "tourit-plan-draft", MINE = "tourit-plan-trips";
const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const write = (k: string, v: unknown) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const blank = (): Form => ({ name: "", answers: {}, windows: [newWindow()], voteDeadline: null, golfers: [newGolfer(), newGolfer(), newGolfer(), newGolfer()] });

const toForm = (t: CaptainTrip): Form => ({
  name: t.name, answers: t.answers, windows: t.windows.length ? t.windows : [newWindow()], voteDeadline: t.voteDeadline,
  golfers: t.golfers.map((g) => ({ id: g.id, name: g.name, homeAirport: g.homeAirport, handicap: g.handicap, canMake: g.canMake, answered: g.answered })),
});
const payload = (f: Form) => ({ ...f, golfers: f.golfers.filter((g) => g.name.trim()) });
const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

function reasons(o: { budgetFit: { fits: number; of: number } | null; canMakeIt: number; courses: { rank: number | null; guest: boolean }[]; start: string }, crew: number, extra?: { longest: number; inSeason: boolean; limit?: number }) {
  const out: string[] = [];
  if (o.budgetFit) out.push(`Works for ${o.budgetFit.fits} of the ${o.budgetFit.of} who set a max`);
  if (o.start) out.push(o.canMakeIt === crew ? "Nobody has said they can't make these dates" : `${people(crew - o.canMakeIt)} can't make these dates`);
  const ranked = o.courses.filter((c) => c.rank).length;
  if (ranked) out.push(ranked === 1 ? "1 nationally ranked course" : `${ranked} nationally ranked courses`);
  if (extra && extra.longest > 0) out.push(extra.limit && extra.longest > extra.limit ? `Watch out: someone travels about ${extra.longest} hours` : `Longest trip in is about ${extra.longest} hours`);
  if (o.courses.some((c) => c.guest)) out.push("At least one course needs a resort stay");
  if (extra && !extra.inSeason) out.push("Watch out: outside the best season");
  return out;
}

export default function Planner({ slug }: { slug?: string }) {
  const [form, setForm] = useState<Form | null>(null);
  const [trip, setTrip] = useState<CaptainTrip | null>(null);
  const [key, setKey] = useState("");
  const [tab, setTab] = useState<Tab>("setup");
  const [fail, setFail] = useState("");
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<{ slug: string; name: string }[]>([]);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [matches, setMatches] = useState<Matches | null>(null);
  const [spot, setSpot] = useState([0, 0, 0]);
  const [swap, setSwap] = useState([0, 0, 0]);
  const [sel, setSel] = useState(0);
  const [round, setRound] = useState(0); // bump to have the trips picked again
  const picked = useRef(-1);
  const [stuck, setStuck] = useState(false);
  const formRef = useRef<Form | null>(null);
  const dirty = useRef(false);
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const url = slug ? `/api/group-trips/${slug}` : "";

  const show = useCallback((f: Form) => { formRef.current = f; setForm(f); }, []);
  const accept = useCallback((t: CaptainTrip) => {
    setTrip(t);
    // Never overwrite something he's in the middle of typing.
    if (!dirty.current) {
      const unnamed = (formRef.current?.golfers ?? []).filter((g) => !g.name.trim() && !t.golfers.some((x) => x.id === g.id));
      const f = toForm(t);
      show({ ...f, golfers: [...f.golfers, ...unnamed] });
    }
  }, [show]);
  const load = useCallback(async () => {
    const r = await api<{ trip: CaptainTrip; captainKey: string }>(url);
    accept(r.trip);
    setKey(r.captainKey);
    return r.trip;
  }, [url, accept]);

  // First load. A captain link carries its secret after the #, which browsers
  // never send to servers or put in logs.
  useEffect(() => {
    let live = true;
    (async () => {
      const saved = (read<{ slug: string; name: string }[]>(MINE) ?? []).filter((x) => x?.slug);
      if (!slug) {
        const d = read<Form>(DRAFT);
        show(d?.golfers?.length && Array.isArray(d.windows) && d.answers ? d : blank());
        setMine(saved);
        return;
      }
      try {
        const k = /key=([\w-]+)/.exec(window.location.hash)?.[1];
        if (k) {
          await api(url, { method: "POST", body: { action: "open", key: k } });
          window.history.replaceState(null, "", window.location.pathname);
        }
        const t = await load();
        if (!live) return;
        write(MINE, [{ slug, name: t.name }, ...saved.filter((x) => x.slug !== slug)].slice(0, 12));
        setTab(t.status === "SETUP" ? "trips" : "group");
      } catch (e) { if (live) setFail(message(e)); }
    })();
    return () => { live = false; };
  }, [slug, url, load, show]);

  /** Save now, in order, and wait for it. */
  const flush = useCallback(async () => {
    if (!slug) return;
    saving.current = saving.current.catch(() => {}).then(async () => {
      if (!dirty.current || !formRef.current) return;
      dirty.current = false;
      try { await api(url, { method: "PATCH", body: payload(formRef.current) }); }
      catch (e) { dirty.current = true; throw e; }
    });
    await saving.current;
  }, [slug, url]);

  const change = (f: Form) => { dirty.current = true; show(f); if (!slug) write(DRAFT, f); };
  useEffect(() => {
    if (!slug || !dirty.current) return;
    const t = setTimeout(() => { if (formRef.current?.golfers.some((g) => g.name.trim())) flush().catch((e) => showToast(message(e))); }, 900);
    return () => clearTimeout(t);
  }, [form, slug, flush]);

  // Keep votes fresh while the captain is watching them.
  useEffect(() => {
    if (!slug || tab !== "group") return;
    const again = () => { if (document.visibilityState === "visible") load().catch(() => {}); };
    const t = setInterval(again, 20_000);
    document.addEventListener("visibilitychange", again);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", again); };
  }, [slug, tab, load]);

  const again = () => { setSpot([0, 0, 0]); setSwap([0, 0, 0]); setMatches(null); setStuck(false); setSel(0); setRound((r) => r + 1); };
  const open = async (t: Tab) => {
    try {
      await flush();
      if (slug) await load();
      if (t === "trips" && tab !== "trips") again();
      setTab(t); window.scrollTo({ top: 0 });
    }
    catch (e) { showToast(message(e)); }
  };

  const status = trip?.status;
  useEffect(() => {
    if (!slug || tab !== "trips" || status !== "SETUP") return;
    let live = true;
    // The first look reads everyone's latest answers. Swaps are instant.
    const fresh = picked.current !== round;
    api<Matches>(`${url}/matches?spot=${spot}&swap=${swap}${fresh ? "&fresh=1" : ""}`)
      .then((m) => { if (live) { picked.current = round; setMatches(m); } })
      .catch((e) => { if (live) { showToast(message(e)); setStuck(true); } });
    return () => { live = false; };
  }, [slug, url, tab, status, spot, swap, round]);

  const seeTrips = async () => {
    const f = formRef.current;
    if (!f) return;
    if (!f.golfers[0]?.name.trim()) return showToast("Add your name first. It's the only thing we need.");
    setBusy(true);
    try {
      if (slug) {
        await open("trips");
        setBusy(false);
      } else {
        const r = await api<{ slug: string }>("/api/group-trips", { method: "POST", body: payload(f) });
        write(DRAFT, null);
        // Full load, so the new captain cookie is in place before anything else runs.
        window.location.assign(`/plan/${r.slug}`);
      }
    } catch (e) { showToast(message(e)); setBusy(false); }
  };

  const act = async (action: string, extra: Record<string, unknown> = {}, then?: Tab) => {
    setBusy(true);
    try {
      await flush();
      const r = await api<{ trip: CaptainTrip }>(url, { method: "POST", body: { action, ...extra } });
      accept(r.trip);
      if (action === "reopen") again();
      if (then) { setTab(then); window.scrollTo({ top: 0 }); }
    } catch (e) { showToast(message(e)); if (action === "send") again(); }
    setBusy(false);
  };

  const removeGolfer = (id: string) => {
    const f = formRef.current;
    if (!f) return;
    const g = f.golfers.find((x) => x.id === id);
    const drop = () => change({ ...formRef.current!, golfers: formRef.current!.golfers.filter((x) => x.id !== id) });
    if (!trip?.golfers.some((x) => x.id === id)) { drop(); if (slug && g?.name.trim()) act("removeGolfer", { id }); return; }
    setConfirm({ title: `Take ${g?.name || "this golfer"} off the trip?`, text: "Their answers and vote go too.", yes: "Remove", run: () => { drop(); act("removeGolfer", { id }); } });
  };

  if (fail) return (
    <Shell><h1>We can&apos;t open this trip</h1><p className={css.lead}>{fail}</p>
      <div className={css.row} style={{ marginTop: 20 }}><Link className={css.btn} href={`/t/${slug}`}>Go to the group page</Link><Link className={css.ghost} style={{ textDecoration: "none" }} href="/plan">Plan a new trip</Link></div></Shell>
  );
  if (!form || (slug && !trip)) return <Shell><p className={css.mut} role="status">Loading your trip</p></Shell>;

  const nav = slug && (
    <nav className={css.tabs} aria-label="Trip">
      {(["setup", "trips", "group"] as Tab[]).map((t) => <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => open(t)}>{{ setup: "Setup", trips: "Trips", group: "Group" }[t]}</button>)}
    </nav>
  );

  return (
    <Shell nav={nav}>
      {tab === "setup" && <>
        {!slug && mine.length > 0 && <div className={css.row} style={{ marginBottom: 22 }}><span className={css.mut}>Pick up where you left off:</span>{mine.slice(0, 4).map((m) => <Link key={m.slug} href={`/plan/${m.slug}`}>{m.name}</Link>)}</div>}
        <SetupForm form={form} change={change} busy={busy} onSeeTrips={seeTrips} onRemoveGolfer={removeGolfer} status={trip?.status ?? "NEW"} />
      </>}
      {tab === "trips" && trip && (trip.status === "SETUP"
        ? <Choose trip={trip} m={matches} stuck={stuck} onAgain={again} sel={sel} setSel={setSel} busy={busy} onSetup={() => open("setup")}
            onSwap={(i) => { setSel(i); setSwap((s) => s.map((x, j) => (j === i ? x + 1 : x))); }}
            onSpot={(i) => { setSel(i); setSwap((s) => s.map((x, j) => (j === i ? 0 : x))); setSpot((s) => s.map((x, j) => (j === i ? x + 1 : x))); }}
            onSend={() => act("send", { spot, swap, seen: matches?.picks.map((p) => p.destSlug) }, "group")} />
        : <Sent trip={trip} sel={sel} setSel={setSel} onReopen={() => setConfirm({ title: "Start over with new trips?", text: "This clears every vote. Everyone's dates, airports and budgets stay.", yes: "Clear votes and start over", run: () => act("reopen", {}, "trips") })} />)}
      {tab === "group" && trip && <Group trip={trip} captainKey={key} busy={busy} onTrips={() => open("trips")}
        onLock={(id, name) => setConfirm({ title: `Lock in ${name}?`, text: "Voting closes and everyone sees the pick on the group link. You can reopen it later.", yes: "Lock it in", run: () => act("lock", { id }) })}
        onUnlock={() => act("unlock")}
        onReset={(id, name) => setConfirm({ title: `Reset ${name}?`, text: "Use this if the wrong person tapped this name. It clears the vote and budget so the right person can answer.", yes: `Reset ${name}`, run: () => act("resetGolfer", { id }) })} />}
      {confirm && <ConfirmSheet title={confirm.title} text={confirm.text} yes={confirm.yes} onClose={() => setConfirm(null)} onYes={() => { const c = confirm; setConfirm(null); c.run(); }} />}
    </Shell>
  );
}

function Choose({ trip, m, stuck, onAgain, sel, setSel, busy, onSwap, onSpot, onSend, onSetup }: {
  trip: CaptainTrip; m: Matches | null; stuck: boolean; onAgain: () => void; sel: number; setSel: (i: number) => void; busy: boolean; onSwap: (i: number) => void; onSpot: (i: number) => void; onSend: () => void; onSetup: () => void;
}) {
  if (!m) return stuck
    ? <><h1>That didn&apos;t load</h1><p className={css.lead}>Your answers are saved.</p><button type="button" className={css.btn} style={{ marginTop: 20 }} onClick={onAgain}>Try again</button></>
    : <Reading name={trip.name} />;
  if (!m.picks.length) return <><h1>Nothing fits yet</h1><p className={css.lead}>Try more regions, fewer rounds, or taking a course off your already-played list.</p><button type="button" className={css.btn} style={{ marginTop: 20 }} onClick={onSetup}>Back to setup</button></>;
  const i = Math.min(sel, m.picks.length - 1), p = m.picks[i], crew = trip.golfers.length;
  const limit = typeof trip.answers.fly === "number" ? trip.answers.fly : undefined;
  return (
    <>
      <h1>{m.picks.length === 1 ? "One trip" : m.picks.length === 2 ? "Two trips" : "Three trips"} for {trip.name}</h1>
      {m.summary && <p className={css.lead} style={{ color: "var(--ink)" }}>{m.summary}</p>}
      <p className={css.lead}>We compared {m.compared.toLocaleString("en-US")} course and date combinations across {m.destinations} destinations.{m.ai ? " AI read your answers and picked these three. It never sees anyone's budget." : ""} Swap anything you don&apos;t like, then send them to the group.</p>
      {!m.ai && <p className={css.warn}>These came from our matching formula, so they don&apos;t reflect anything you typed in your own words. <button type="button" className={css.link} onClick={onAgain}>Try the full pick again</button></p>}
      {m.mustPlayMissing && <p className={css.warn}>We don&apos;t have {String(trip.answers.mustPlay)} in our trip areas yet, so these don&apos;t include it.</p>}
      <div className={css.opts}>
        {m.picks.map((x, j) => (
          <TripCard key={x.destSlug} tag={x.label} name={x.destName} start={x.start} end={x.end} avg={x.avgCost} courses={x.courses} ai={x.ai} on={j === i}
            why={reasons(x, crew, { longest: x.longestHours, inSeason: x.inSeason, limit })}>
            <button type="button" className={css.btn} aria-pressed={j === i} onClick={() => setSel(j)}>{j === i ? "Showing prices" : "Show prices"}</button>
            <button type="button" className={css.ghost} disabled={x.variants < 2} onClick={() => onSwap(j)}>Swap courses</button>
            <button type="button" className={css.ghost} onClick={() => onSpot(j)}>New spot</button>
          </TripCard>
        ))}
      </div>
      <div className={css.foot} style={{ marginTop: 28 }}>
        <span className={css.mut}>Happy with these? They go on the group link for a vote.</span>
        <button type="button" className={css.btn} disabled={busy} onClick={onSend}>{busy ? "Sending" : "Put these to a vote"}</button>
      </div>
      <TripDetail destName={p.destName} destAirport={p.destAirport} airportMin={p.airportMin} base={p.baseCost} golfers={trip.golfers} />
    </>
  );
}

const READING = ["Reading everyone's answers", "Comparing courses, dates and flights", "Narrowing it down to three"];
function Reading({ name }: { name: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => Math.min(n + 1, READING.length - 1)), 3500); return () => clearInterval(t); }, []);
  return <div style={{ padding: "8vh 0", textAlign: "center" }}><h1>Picking trips for {name}</h1><p className={css.mut} style={{ marginTop: 12 }} role="status">{READING[i]}. This can take up to half a minute.</p></div>;
}

function Sent({ trip, sel, setSel, onReopen }: { trip: CaptainTrip; sel: number; setSel: (i: number) => void; onReopen: () => void }) {
  const i = Math.min(sel, trip.options.length - 1), p = trip.options[i];
  if (!p) return null;
  return (
    <>
      <h1>{trip.status === "LOCKED" ? "The trips you voted on" : "What the group is voting on"}</h1>
      <p className={css.lead}>These stay put so nobody&apos;s vote changes after the fact.</p>
      <div className={css.opts}>
        {trip.options.map((x, j) => (
          <TripCard key={x.id} tag={x.id === trip.pickedOptionId ? "Locked in" : x.label} name={x.destName} start={x.start} end={x.end} avg={x.avgCost} courses={x.courses} ai={x.ai} on={j === i} why={reasons(x, trip.golfers.length)}>
            <button type="button" className={css.btn} aria-pressed={j === i} onClick={() => setSel(j)}>{j === i ? "Showing prices" : "Show prices"}</button>
          </TripCard>
        ))}
      </div>
      <TripDetail destName={p.destName} destAirport={p.destAirport} airportMin={p.airportMin} base={p.baseCost} golfers={trip.golfers} />
      <button type="button" className={css.ghost} style={{ marginTop: 26 }} onClick={onReopen}>Start over with new trips</button>
    </>
  );
}

function Group({ trip, captainKey, busy, onLock, onUnlock, onReset, onTrips }: {
  trip: CaptainTrip; captainKey: string; busy: boolean; onLock: (id: string, name: string) => void; onUnlock: () => void; onReset: (id: string, name: string) => void; onTrips: () => void;
}) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const link = `${origin}/t/${trip.slug}`;
  const voted = trip.golfers.filter((g) => g.voted).length, crew = trip.golfers.length;
  const picked = trip.options.find((o) => o.id === trip.pickedOptionId);
  const best = Math.max(0, ...trip.options.map((o) => o.points));
  const leaders = trip.options.filter((o) => best > 0 && o.points === best);
  const text = picked
    ? `${trip.name} is on: ${picked.destName}, ${span(picked.start, picked.end)}. Details here: ${link}`
    : trip.options.length
      ? `${trip.name}: ${trip.options.map((o) => `${o.destName} (${about(o.avgCost)})`).join(", ")}. Pick your dates, set your budget (only you see it) and vote. No login: ${link}`
      : `${trip.name}: tell me where you're flying from, which dates work and your budget (only you see it). Takes a minute, no login: ${link}`;
  const send = async () => {
    if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e instanceof DOMException && e.name === "AbortError") return; } }
    showToast((await copyText(text)) ? "Copied. Paste it in the group chat." : "Couldn't copy. Press and hold the link instead.", "success");
  };
  const captainLink = async () => {
    const ok = await copyText(`${origin}/plan/${trip.slug}#key=${captainKey}`);
    showToast(ok ? "Captain link copied. Keep it to yourself." : "Couldn't copy the link on this browser.", ok ? "success" : "error");
  };
  return (
    <>
      <h1>{picked ? `It's ${picked.destName}` : trip.options.length ? `${voted} of ${crew} have voted` : "Get the group in"}</h1>
      <p className={css.lead}>{picked ? `${span(picked.start, picked.end)}, ${about(picked.avgCost)} a person.` : trip.options.length ? `One link for the group chat. Nobody downloads anything or makes an account.${trip.voteDeadline ? ` Vote by ${day(trip.voteDeadline, { weekday: "long", month: "long", day: "numeric" })}.` : ""}` : "Send the link now to collect airports, dates and private budgets. When you're ready, pick three trips and the same link becomes the vote."}</p>
      <div className={css.linkBox} style={{ maxWidth: 620 }}>
        <input className={css.in} readOnly aria-label="Group link" value={link} onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className={css.btn} onClick={send}>Share</button>
      </div>
      <div className={css.row}>
        <Link className={css.link} href={`/t/${trip.slug}`}>{picked ? "See the group page" : "Answer for yourself"}</Link>
        <button type="button" className={css.link} onClick={captainLink}>Copy my captain link</button>
        <span className={`${css.mut} ${css.sm}`}>Use it to run the trip from another phone or computer.</span>
      </div>
      <div className={css.split}>
        <section>
          <h2>{picked ? "The rounds" : "Votes so far"}</h2>
          {picked && <div className={css.card} style={{ marginTop: 14 }}><Rounds courses={picked.courses} /></div>}
          {!trip.options.length && <><p className={css.mut} style={{ margin: "8px 0 16px" }}>No trips to vote on yet.</p><button type="button" className={css.btn} onClick={onTrips}>Pick three trips</button></>}
          {!picked && trip.options.length > 0 && <>
            <p className={`${css.mut} ${css.sm}`} style={{ margin: "6px 0 14px" }}>A first choice is worth 3 points, second 2, third 1.{leaders.length > 1 ? " It's a tie at the top, so it's your call." : ""}</p>
            {trip.options.map((o) => (
              <div key={o.id} className={css.result}>
                <div className={`${css.row} ${css.between}`}><b>{o.destName}</b><span>{o.points} {o.points === 1 ? "point" : "points"}</span></div>
                <div className={css.bar}><i style={{ width: `${best ? (o.points / best) * 100 : 0}%` }} /></div>
                <div className={`${css.row} ${css.between}`}>
                  <span className={`${css.mut} ${css.sm}`}>{o.firsts} first {o.firsts === 1 ? "choice" : "choices"}{o.budgetFit ? `. Works for ${o.budgetFit.fits} of ${o.budgetFit.of} budgets` : ""}</span>
                  <button type="button" className={leaders.length === 1 && leaders[0].id === o.id ? css.btn : css.ghost} disabled={busy} onClick={() => onLock(o.id, o.destName)}>Lock this in</button>
                </div>
              </div>
            ))}
          </>}
          {picked && <button type="button" className={css.ghost} style={{ marginTop: 18 }} disabled={busy} onClick={onUnlock}>Reopen the vote</button>}
        </section>
        <section>
          <h2>The crew</h2>
          <p className={`${css.mut} ${css.sm}`} style={{ margin: "6px 0 8px" }}>{trip.budgetsIn} of {crew} set a private max. You&apos;ll see how many each trip works for once 3 have, never whose number is whose.</p>
          {trip.golfers.map((g) => (
            <div key={g.id} className={css.person}>
              <span><b>{g.name}</b> <span className={`${css.mut} ${css.sm}`}>{g.homeAirport ?? "no airport"}</span></span>
              <span className={css.row}><span className={css.sm}>{g.voted ? "Voted" : g.answered ? "Answered, no vote yet" : "Waiting"}</span>
                {g.claimed && trip.status !== "LOCKED" && <button type="button" className={`${css.link} ${css.sm}`} aria-label={`Reset ${g.name}`} onClick={() => onReset(g.id, g.name)}>Reset</button>}</span>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
