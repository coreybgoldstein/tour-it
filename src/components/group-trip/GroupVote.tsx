"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { about, day, span, usd } from "@/lib/group-trip/format";
import { funFor, needsSchedule } from "@/lib/group-trip/fun";
import { HERO, tripPhoto } from "@/lib/group-trip/photos";
import { travel } from "@/lib/group-trip/travel";
import type { GroupView } from "@/lib/group-trip/types";
import { TripTags } from "./icons";
import { Pic } from "./Reveal";
import { FunList, Rounds, TripPhoto } from "./Trips";
import { AirportPick, HandicapInput, Shell, api, message } from "./ui";
import css from "./groupTrip.module.css";

type Mine = { golferId: string; newName: string; homeAirport: string | null; handicap: number | null; maxBudget: number | null; canMake: Record<string, boolean>; votes: string[] };
const EMPTY: Mine = { golferId: "", newName: "", homeAirport: null, handicap: null, maxBudget: null, canMake: {}, votes: [] };
const NEW = "new";

export default function GroupVote({ slug }: { slug: string }) {
  const [trip, setTrip] = useState<GroupView | null>(null);
  const [f, setF] = useState<Mine>(EMPTY);
  const [fail, setFail] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const url = `/api/group-trips/${slug}/group`;

  const accept = useCallback((t: GroupView) => {
    setTrip(t);
    if (t.me) setF({ golferId: t.me.id, newName: "", homeAirport: t.me.homeAirport, handicap: t.me.handicap, maxBudget: t.me.maxBudget, canMake: t.me.canMake, votes: t.me.votes });
  }, []);
  useEffect(() => {
    api<{ trip: GroupView }>(url).then((r) => accept(r.trip)).catch((e) => setFail(message(e)));
  }, [url, accept]);

  if (fail) return <Shell><h1>We can&apos;t open this trip</h1><p className={css.lead}>{fail}</p></Shell>;
  if (!trip) return <Shell><p className={css.mut} role="status">Loading the trip</p></Shell>;

  const set = (p: Partial<Mine>) => { setF((x) => ({ ...x, ...p })); setSaved(false); setErr(""); };
  const priceFor = (o: GroupView["options"][number]) => (f.homeAirport ? o.baseCost + travel(f.homeAirport, o.destAirport, o.airportMin).cost : o.avgCost);
  const picked = trip.options.find((o) => o.id === trip.pickedOptionId);
  const captain = trip.captainName;

  if (trip.status === "LOCKED" && picked) return (
    <Shell>
      <div className={css.ballot}>
        <TripPhoto slug={picked.destSlug} courses={picked.courses} name={picked.destName} sizes="(max-width: 600px) 100vw, 560px" />
        <h1 style={{ marginTop: 20 }}>{trip.name} is on</h1>
        <p style={{ margin: "6px 0 12px", fontSize: 19 }}>{span(picked.start, picked.end)}</p>
        <TripTags slug={picked.destSlug} max={5} />
        <div style={{ margin: "16px 0" }}><span className={css.price}>{about(priceFor(picked))}</span> <span className={css.mut}>{f.homeAirport ? `for you, from ${f.homeAirport}` : "average per person"}</span></div>
        <Rounds courses={picked.courses} />
        <p className={css.hint} style={{ marginTop: 14 }}>Tap a course to scout it. Prices are ballparks covering golf, lodging and travel. {captain} takes it from here.</p>
        <div className={css.q}><FunList items={funFor(picked.destSlug, picked.start, picked.end).slice(0, 4).map((x) => ({ ...x, checkDates: needsSchedule(x) }))} /></div>
        <div className={css.q} style={{ marginTop: 18 }}><h2 className={css.lb}>The crew</h2><p>{trip.golfers.map((g) => g.name).join(", ")}</p></div>
        {trip.isCaptainDevice && <Link className={`${css.btn} ${css.full}`} href={`/plan/${slug}`}>Back to your trip</Link>}
      </div>
    </Shell>
  );

  const chosen = f.golferId === NEW ? null : trip.golfers.find((g) => g.id === f.golferId);
  const vote = (id: string) => {
    if (!f.votes.includes(id) && f.votes.length >= 3) return;
    set({ votes: f.votes.includes(id) ? f.votes.filter((x) => x !== id) : [...f.votes, id] });
  };
  const submit = async () => {
    if (!f.golferId) return setErr("Tap your name at the top first.");
    if (f.golferId === NEW && !f.newName.trim()) return setErr("Add your name first.");
    if (trip.options.length && !f.votes.length) return setErr("Tap at least one trip to vote.");
    if (f.maxBudget && f.maxBudget < 200) return setErr(`Your max is ${usd(f.maxBudget)}. Fix it, or leave it blank.`);
    setBusy(true); setErr("");
    try {
      const { golferId, newName, ...rest } = f;
      const r = await api<{ trip: GroupView }>(url, { method: "POST", body: { ...rest, ...(golferId === NEW ? { newName } : { golferId }) } });
      accept(r.trip); setSaved(true);
      showToast(r.trip.options.length ? "Vote counted." : "Got it. Your captain can see it now.", "success");
    } catch (e) { setErr(message(e)); }
    setBusy(false);
  };
  const best = Math.max(1, ...trip.options.map((o) => o.points));
  const waiting = trip.golfers.filter((g) => !g.voted).map((g) => g.name);

  return (
    <Shell>
      <div className={css.ballot}>
        <div className={css.ballotTop}><Pic path={HERO.kapalua.path} alt="" sizes="(max-width: 600px) 100vw, 560px" priority /><span>{HERO.kapalua.name}, {HERO.kapalua.where}</span></div>
        <h1>{trip.me ? `You're on ${trip.name}` : `${captain} wants you on ${trip.name}`}</h1>
        <p className={css.hint}>Takes about a minute. No login, no app.{trip.voteDeadline ? ` Vote by ${day(trip.voteDeadline, { weekday: "long", month: "long", day: "numeric" })}.` : ""}</p>

        {!trip.me && <div className={css.q} role="group" aria-label="Who are you?">
          <h2 className={css.lb}>Who are you?</h2>
          <div className={css.chips}>
            {trip.golfers.map((g) => <button key={g.id} type="button" disabled={g.claimed} aria-pressed={f.golferId === g.id} onClick={() => set({ golferId: g.id, ...g.prefill })}>{g.name}{g.claimed ? " (answered)" : ""}</button>)}
            <button type="button" aria-pressed={f.golferId === NEW} onClick={() => set({ golferId: NEW, homeAirport: null, handicap: null, canMake: {} })}>I&apos;m not listed</button>
          </div>
          {f.golferId === NEW && <input className={css.in} style={{ marginTop: 12 }} aria-label="Your name" placeholder="Your name" maxLength={40} value={f.newName} onChange={(e) => set({ newName: e.target.value })} />}
        </div>}

        <div className={`${css.q} ${css.two}`}>
          <div><h2 className={css.lb} style={{ marginBottom: 8 }}>Flying from</h2><AirportPick value={f.homeAirport} ariaLabel="Flying from" onChange={(homeAirport) => set({ homeAirport })} /></div>
          <div><h2 className={css.lb} style={{ marginBottom: 8 }}>Handicap</h2><HandicapInput value={f.handicap} ariaLabel="Handicap" onChange={(handicap) => set({ handicap })} /></div>
        </div>

        {trip.windows.length > 0 && <div className={css.q} role="group" aria-label="Which dates work?">
          <h2 className={css.lb}>Which dates work?</h2><p className={css.hint}>Tap off the ones you can&apos;t make.</p>
          <div className={css.chips}>
            {trip.windows.map((w) => <button key={w.id} type="button" aria-pressed={f.canMake[w.id] !== false}
              onClick={() => { const c = { ...f.canMake }; if (c[w.id] === false) delete c[w.id]; else c[w.id] = false; set({ canMake: c }); }}>{span(w.start, w.end)}</button>)}
          </div>
        </div>}

        <div className={css.q}>
          <label className={css.lb} htmlFor="max">The most you&apos;d spend, all in</label>
          <p className={css.hint}>Private. {captain} only sees how many people each trip works for, never your number.</p>
          <input id="max" className={css.in} style={{ marginTop: 10, maxWidth: 220 }} inputMode="numeric" autoComplete="off" placeholder="$1,500" value={f.maxBudget ? usd(f.maxBudget) : ""}
            onChange={(e) => set({ maxBudget: parseInt(e.target.value.replace(/\D/g, "").slice(0, 5), 10) || null })} />
        </div>

        {trip.options.length > 0 ? <div className={css.q}>
          <h2 className={css.lb}>Rank the trips</h2>
          <p className={css.hint}>Tap your favorite first, then your second. {f.homeAirport ? `Prices are ballparks for you, from ${f.homeAirport}.` : "Add your airport to see your own price."}</p>
          <div className={css.vote}>
            {trip.options.map((o) => {
              const r = f.votes.indexOf(o.id), pic = tripPhoto(o.destSlug, o.courses), fun = funFor(o.destSlug, o.start, o.end).slice(0, 3).map((x) => ({ ...x, checkDates: needsSchedule(x) }));
              return (
                <div key={o.id} className={css.voteCard} data-on={r >= 0}>
                  <div className={css.voteShot}>{pic && <Pic path={pic.path} alt={pic.name} sizes="(max-width: 600px) 100vw, 520px" />}{r >= 0 && <em>{["1st", "2nd", "3rd"][r]}</em>}</div>
                  <button type="button" className={css.voteMain} aria-pressed={r >= 0} onClick={() => vote(o.id)}>
                    <span><b>{o.destName}</b><br /><span className={css.sm}>{span(o.start, o.end)}</span></span><b>{about(priceFor(o))}</b>
                  </button>
                  <TripTags slug={o.destSlug} />
                  <details><summary>Courses and things to do</summary><ul>{o.courses.map((c) => <li key={c.id}><a href={`/courses/${c.id}`} target="_blank" rel="noreferrer">{c.name}</a>, {about(c.fee)}</li>)}</ul><FunList items={fun} /></details>
                </div>
              );
            })}
          </div>
        </div> : <div className={css.q}><h2 className={css.lb}>The trips are coming</h2><p className={css.hint}>{captain} is still picking. Fill in your part now and vote from this same link later.</p></div>}

        {err && <p className={css.err} role="alert" style={{ marginBottom: 12 }}>{err}</p>}
        <button type="button" className={`${css.btn} ${css.full}`} disabled={busy} onClick={submit}>{busy ? "Saving" : trip.me ? "Update my answers" : trip.options.length ? "Count my vote" : "Send my answers"}</button>
        {saved && <p className={css.done} role="status">Got it{chosen ? `, ${chosen.name}` : ""}. Come back to this link on this phone to change anything.</p>}

        {trip.me && trip.me.votes.length > 0 && <div className={css.q} style={{ marginTop: 20 }}>
          <h2 className={css.lb}>Where it stands</h2>
          {trip.options.map((o) => <div key={o.id} style={{ marginTop: 12 }}><div className={`${css.row} ${css.between}`}><span>{o.destName}</span><span>{o.points} {o.points === 1 ? "point" : "points"}</span></div><div className={css.bar}><i style={{ width: `${(o.points / best) * 100}%` }} /></div></div>)}
          <p className={css.hint} style={{ marginTop: 12 }}>{waiting.length ? `Still waiting on ${waiting.join(", ")}.` : "Everyone has voted."}</p>
        </div>}
        {trip.isCaptainDevice && <Link className={css.link} style={{ display: "block", textAlign: "center", marginTop: 8 }} href={`/plan/${slug}`}>Back to your captain page</Link>}
      </div>
    </Shell>
  );
}
