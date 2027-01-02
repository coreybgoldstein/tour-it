"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, MoonStar } from "lucide-react";
import { showToast } from "@/lib/toast";
import { about, day, span, usd, whenText, isEmail } from "@/lib/group-trip/format";
import { groupFlight, myFlight } from "@/lib/group-trip/flights";
import { funFor } from "@/lib/group-trip/fun";
import { HERO, tripPhoto } from "@/lib/group-trip/photos";
import { place } from "@/lib/group-trip/places";
import { travel } from "@/lib/group-trip/travel";
import { landsNextDay } from "@/lib/group-trip/booked";
import type { DateWindow, GroupView, Survey } from "@/lib/group-trip/types";
import { TripTags } from "./icons";
import { Emblem, PhotoCredit, Poster } from "./Place";
import { Pic } from "./Reveal";
import { BookedList } from "./Booked";
import { GroupBooking } from "./Booking";
import Travel from "./Travel";
import { ReachForm, UpdateList, newReach, type ReachDraft } from "./Updates";
import { Wants } from "./Survey";
import { RangeCalendar } from "./Calendar";
import { Play, WrapUp } from "./Play";
import PlanBoard, { type Weigh } from "./PlanBoard";
import { CostList, FunList, Rounds, TripHero } from "./Trips";
import { AirportPick, HandicapInput, PlacePick, Shell, api, message } from "./ui";
import { Back } from "./TopBar";
import css from "./groupTrip.module.css";

type Mine = { golferId: string; newName: string; email: string; homeAirport: string | null; handicap: number | null; maxBudget: number | null; canMake: Record<string, boolean>; /** "Not sure yet", so we can move on without an answer. */ unsure: boolean; suggest: DateWindow[]; votes: string[]; survey: Survey; /** Rather not say what they'd spend. */ noBudget: boolean };
const NO_SURVEY: Survey = { where: [], prio: [], level: [], food: "" };
const EMPTY: Mine = { golferId: "", newName: "", email: "", homeAirport: null, handicap: null, maxBudget: null, canMake: {}, unsure: false, suggest: [], votes: [], survey: NO_SURVEY, noBudget: false };
const NEW = "new", PLACE = ["1st", "2nd", "3rd"];
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const StepHead = ({ n, title, done, note }: { n?: number; title: string; done?: boolean; note?: string }) => (
  <h2 className={css.stepHead}>{n && <i data-done={done}>{done ? <Check size={22} strokeWidth={3.2} aria-hidden="true" /> : n}</i>}<span className={css.stepTitle}>{title}{note && <span className={css.later}>{note}</span>}</span></h2>
);

export default function GroupVote({ slug }: { slug: string }) {
  const [trip, setTrip] = useState<GroupView | null>(null);
  const [f, setF] = useState<Mine>(EMPTY);
  const [fail, setFail] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [who, setWho] = useState<string | null>(null), [offer, setOffer] = useState(false);
  const [draft, setDraft] = useState<ReachDraft | null>(null);
  const url = `/api/group-trips/${slug}/group`;

  const accept = useCallback((t: GroupView) => {
    setTrip(t);
    if (t.me) setF({ golferId: t.me.id, newName: "", email: t.me.email ?? "", homeAirport: t.me.homeAirport, handicap: t.me.handicap, maxBudget: t.me.maxBudget, canMake: t.me.canMake, unsure: t.me.answered && !Object.keys(t.me.canMake).length, suggest: [], votes: t.me.votes, survey: t.me.survey ?? NO_SURVEY, noBudget: t.me.answered && t.me.maxBudget == null });
    // Nobody but the captain is listed yet, so skip straight to typing a name.
    else if (t.survey && !t.golfers.some((g) => !g.claimed && (t.isCaptainDevice || g.name !== t.captainName))) setF((x) => (x.golferId ? x : { ...x, golferId: NEW }));
    else if (t.survey && t.isCaptainDevice) { const c = t.golfers.find((g) => g.name === t.captainName); if (c && !c.claimed) setF((x) => (x.golferId ? x : { ...x, golferId: c.id, ...c.prefill })); }
    setSaved(!!t.me?.answered);
  }, []);
  useEffect(() => {
    api<{ trip: GroupView }>(url).then((r) => accept(r.trip)).catch((e) => setFail(message(e)));
  }, [url, accept]);

  if (fail) return <Shell back={<Back appOnly />}><h1>We can&apos;t open this trip</h1><p className={css.lead}>{fail}</p></Shell>;
  if (!trip) return <Shell back={<Back appOnly />}><p className={css.mut} role="status">Loading the trip</p></Shell>;

  const set = (p: Partial<Mine>) => { setF((x) => ({ ...x, ...p })); setSaved(false); setErr(""); };
  const priceFor = (o: GroupView["options"][number]) => (f.homeAirport ? o.baseCost + travel(f.homeAirport, o.destAirport, o.airportMin).cost : o.avgCost);
  const picked = trip.options.find((o) => o.id === trip.pickedOptionId);
  const captain = trip.captainName;

  // Trip updates. Works before voting, after it, and once the trip is on.
  const reach = draft ?? newReach(trip.canText);
  const saveReach = async (b: ReachDraft | { by: "off" }, golferId: string | null) => {
    if (!trip.me && !golferId) { showToast("Select your name first."); go("who"); return false; }
    setBusy(true);
    try {
      const r = await api<{ trip: GroupView }>(`/api/group-trips/${slug}/updates`, { method: "POST", body: { ...b, golferId } });
      setTrip(r.trip); // not accept(), which would wipe a ranking they haven't sent yet
      if (r.trip.me) setF((x) => ({ ...x, golferId: r.trip.me!.id }));
      showToast(b.by === "off" ? "Turned off." : b.by === "text" ? "You're in. We just texted you." : "You're in. Check your inbox.", "success");
      setBusy(false);
      return true;
    } catch (e) { showToast(message(e)); setBusy(false); return false; }
  };

  if (trip.status === "LOCKED" && picked) {
    const open = trip.golfers.filter((g) => !g.claimed && (trip.isCaptainDevice || g.name !== captain));
    const weigh = async (w: Weigh) => {
      if (!trip.me && !who) { showToast("Select your name first, so everyone knows who said it."); go("who"); return; }
      setBusy(true);
      try { accept((await api<{ trip: GroupView }>(`/api/group-trips/${slug}/plan`, { method: "POST", body: { ...w, golferId: who } })).trip); }
      catch (e) { showToast(message(e)); }
      setBusy(false);
    };
    const days = trip.plan?.days ?? [], crew = trip.golfers.map((g) => ({ id: g.id, name: g.name, handicap: g.handicap, free: !g.claimed && (trip.isCaptainDevice || g.name !== captain) }));
    return (
      <Shell back={<Back appOnly />}>
        <TripHero slug={picked.destSlug} courses={picked.courses} title={`${trip.name} is on`} sub={`${picked.destName}, ${span(picked.start, picked.end)}`} />
        {trip.play && <WrapUp play={trip.play} crew={crew} />}
        <div className={css.lockedGrid}>
          <div>
            {trip.updates.length > 0 && <div className={css.latest}><h2>Latest from {captain}</h2><UpdateList list={trip.updates.slice(0, 3)} from={captain} /></div>}
            {(trip.me || open.length > 0) && !trip.me?.reach && <div className={css.getReach}>
              <h2>{trip.canText ? "Get trip updates by text" : "Get trip updates"}</h2>
              {!trip.me && <div className={css.chips} role="group" aria-label="Which one are you?">{open.map((g) => <button key={g.id} type="button" aria-pressed={who === g.id} onClick={() => setWho(g.id)}>{g.name}</button>)}</div>}
              <ReachForm id="reach" reach={null} canText={trip.canText} draft={reach} busy={busy} note={`${!trip.me ? "Select your name. " : ""}Tee time changes, news from ${captain} and a heads-up before you go.`} onDraft={setDraft} onSave={(b) => saveReach(b, who)} />
            </div>}
            <BookedList booked={trip.booked} where={trip.town ?? picked.destName} />
            <GroupBooking trip={trip} picked={picked} home={f.homeAirport} />
            <Travel golfers={trip.golfers.map((g) => ({ id: g.id, name: g.name, free: !g.claimed && (trip.isCaptainDevice || g.name !== captain) }))} legs={trip.travel} me={trip.me?.id ?? null} captain={false} address={trip.address}
              days={days} note={myFlight(f.homeAirport, picked.destAirport, picked.start, picked.end, picked.overnight)} overnight={landsNextDay(trip.plan)} airport={picked.destAirport} busy={busy} onSave={async (b) => {
                setBusy(true);
                try { accept((await api<{ trip: GroupView }>(`/api/group-trips/${slug}/travel`, { method: "POST", body: b })).trip); showToast("Saved. Everyone on the trip can see it.", "success"); setBusy(false); return true; }
                catch (e) { showToast(message(e)); setBusy(false); return false; }
              }} />
            {trip.plan && <PlanBoard plan={trip.plan} busy={busy} captain={captain} onWeigh={weigh}>
              {!trip.me && open.length > 0 && <div id="who" className={css.whoAmI}><b>Which one are you?</b><div className={css.chips}>{open.map((g) => <button key={g.id} type="button" aria-pressed={who === g.id} onClick={() => setWho(g.id)}>{g.name}</button>)}</div></div>}
            </PlanBoard>}
            {trip.play && <Play play={trip.play} crew={crew} me={trip.me?.id ?? null} captain={false} busy={busy} start={picked.start} onPlay={async (op, as) => {
              setBusy(true);
              try { accept((await api<{ trip: GroupView }>(`/api/group-trips/${slug}/play`, { method: "POST", body: { ...op, as: as ?? who } })).trip); setBusy(false); return true; }
              catch (e) { showToast(message(e)); setBusy(false); return false; }
            }} />}
          </div>
          <aside>
            <h2>What you&apos;d pay</h2>
            <div style={{ margin: "14px 0" }}><span className={css.price}>{about(priceFor(picked))}</span> <span className={css.mut}>{f.homeAirport ? `for you, from ${place(f.homeAirport)?.name}` : "average per person"}</span></div>
            {picked.costs && <CostList trip={{ slug: picked.destSlug, courses: picked.courses, start: picked.start, end: picked.end }} costs={picked.costs} there={f.homeAirport ? travel(f.homeAirport, picked.destAirport, picked.airportMin).cost : Math.max(0, picked.avgCost - picked.baseCost)} thereNote={f.homeAirport ? `From ${place(f.homeAirport)?.name}` : "Group average"} totalNote={f.homeAirport ? "For you" : "Average per person"} />}
            <h2 style={{ marginTop: 34 }}>The courses</h2>
            <div style={{ marginTop: 12 }}><Rounds courses={picked.courses} /></div>
            <p className={css.hint}>Tap a course to see it. Prices are our best estimate until the real ones come in.</p>
            <h2 style={{ marginTop: 34 }}>The crew</h2>
            <p style={{ marginTop: 8 }}>{trip.golfers.map((g) => g.name).join(", ")}</p>
            {trip.me?.reach && <><h2 style={{ marginTop: 34 }}>Your updates</h2><ReachForm id="reach" reach={trip.me.reach} canText={trip.canText} draft={reach} busy={busy} note="" onDraft={setDraft} onSave={(b) => saveReach(b, null)} /></>}
            {trip.isCaptainDevice && <Link className={`${css.btn} ${css.full}`} style={{ marginTop: 20 }} href={`/plan/${slug}`}>Back to your trip</Link>}
          </aside>
        </div>
      </Shell>
    );
  }

  if (trip.voteClosed && trip.options.length) {
    const top = Math.max(1, ...trip.options.map((o) => o.points));
    return (
      <Shell back={<Back appOnly />}>
        <div className={css.ballot}>
          <h1 style={{ marginTop: 24 }}>Voting&apos;s closed on {trip.name}</h1>
          <p className={css.hint} style={{ marginTop: 10 }}>The vote ended {trip.voteDeadline ? day(trip.voteDeadline, { weekday: "long", month: "long", day: "numeric" }) : ""}. {captain} picks the winner from here, and this link will show it.</p>
          <div className={css.stand}>
            {[...trip.options].sort((x, y) => y.points - x.points).map((o) => <div key={o.id} style={{ marginTop: 12 }}><div className={`${css.row} ${css.between}`}><b>{o.destName}</b><span>{o.points} {o.points === 1 ? "point" : "points"}</span></div><div className={css.bar}><i style={{ width: `${(o.points / top) * 100}%` }} /></div></div>)}
          </div>
          {trip.isCaptainDevice && <Link className={`${css.btn} ${css.full}`} style={{ marginTop: 20 }} href={`/plan/${slug}`}>Back to your trip</Link>}
        </div>
      </Shell>
    );
  }

  const chosen = f.golferId === NEW ? null : trip.golfers.find((g) => g.id === f.golferId);
  const count = trip.options.length, left = f.votes.length < Math.min(3, count);
  const nameOf = (id: string) => trip.options.find((o) => o.id === id)?.destName ?? "";
  const vote = (id: string) => {
    if (f.votes.includes(id)) return set({ votes: f.votes.filter((x) => x !== id) });
    if (left) set({ votes: [...f.votes, id] });
  };
  const submit = async () => {
    if (f.maxBudget && f.maxBudget < 200) return setErr(`Your max is ${usd(f.maxBudget)}. Fix it, or leave it blank.`);
    setBusy(true); setErr("");
    try {
      const { golferId, newName, unsure, survey, ...rest } = f;
      // They tapped the dates that work, so the rest don't. Nothing tapped means they haven't said.
      const said = !unsure && (saidYes || noneWork);
      rest.canMake = said ? Object.fromEntries(trip.windows.map((w) => [w.id, f.canMake[w.id] === true])) : {};
      const r = await api<{ trip: GroupView }>(url, { method: "POST", body: { ...rest, ...(trip.survey ? { survey } : {}), ...(golferId === NEW ? { newName } : { golferId }) } });
      accept(r.trip); setSaved(true);
      showToast(r.trip.options.length ? "Vote counted." : "Thank you. Your answers are in.", "success");
      setTimeout(() => go("standings"), 60);
      // They filled in a number but went straight for the vote button.
      if (reach.agree && reach.to.trim() && await saveReach(reach, r.trip.me?.id ?? null)) setDraft(null);
    } catch (e) { setErr(message(e)); }
    setBusy(false);
  };
  const best = Math.max(1, ...trip.options.map((o) => o.points));
  const waiting = trip.golfers.filter((g) => !g.voted).map((g) => g.name);

  // Top of the ballot: a photo from one of these trips, when we have one.
  const topOption = trip.options.find((o) => tripPhoto(o.destSlug, o.courses)), top = topOption && tripPhoto(topOption.destSlug, topOption.courses), topAt = topOption?.destSlug;

  // The bar at the bottom always says the next thing to do.
  const saidYes = trip.windows.some((w) => f.canMake[w.id] === true) || f.suggest.length > 0, noneWork = trip.windows.length > 0 && trip.windows.every((w) => f.canMake[w.id] === false);
  const needDates = trip.windows.length > 0 && !saidYes && !noneWork && !f.unsure, sv = count ? null : trip.survey, steps = count ? 3 : sv ? (sv.askWhere ? 6 : 5) : 2;
  const soleNew = !!sv && !trip.me && f.golferId === NEW && !trip.golfers.some((g) => !g.claimed && (trip.isCaptainDevice || g.name !== captain));
  const noName = !f.golferId || (f.golferId === NEW && !f.newName.trim());
  // The captain gave us theirs when they started the trip.
  const askEmail = !(trip.captainEmailed && chosen?.name === captain);
  const next: { say: string; label: string; ready: boolean; run: () => void } =
    noName ? { say: `Step 1 of ${steps}`, label: f.golferId === NEW ? "Add your name" : "Select your name", ready: false, run: () => go("who") }
    : askEmail && !isEmail(f.email) ? { say: `Step 1 of ${steps}`, label: f.email.trim() ? "Check your email" : "Add your email", ready: false, run: () => document.getElementById("email")?.focus() }
    : sv && !f.homeAirport ? { say: `Step 1 of ${steps}`, label: "Add your city", ready: false, run: () => go("who") }
    : needDates ? { say: `Step 2 of ${steps}`, label: "Pick your dates", ready: false, run: () => go("when") }
    : sv && !f.maxBudget && !f.noBudget ? { say: `Step 3 of ${steps}`, label: "Add your budget", ready: false, run: () => go("budget") }
    : sv?.askWhere && !f.survey.where.length ? { say: `Step 4 of ${steps}`, label: "Choose destinations", ready: false, run: () => go("where") }
    : sv && !f.survey.prio.length ? { say: `Step ${steps - 1} of ${steps}`, label: "What matters most", ready: false, run: () => go("prio") }
    : sv && !f.survey.level.length ? { say: `Step ${steps} of ${steps}`, label: "Your game", ready: false, run: () => go("level") }
    : count && !f.votes.length ? { say: "Step 3 of 3", label: "Pick your favorite", ready: false, run: () => go("rank") }
    : saved ? { say: "You can change it any time", label: count ? "Vote counted" : "Sent", ready: false, run: () => go("standings") }
    : { say: sv ? "Your budget stays private" : count ? (f.votes.length === 1 && count > 1 ? "Add a 2nd choice, or vote now" : `1st: ${nameOf(f.votes[0])}`) : "Your captain sees it right away", label: busy ? "Saving" : trip.me?.votes.length ? "Update my vote" : count ? "Count my vote" : trip.me ? "Update my answers" : "Send my answers", ready: true, run: submit };

  const ask = !count ? "" : f.votes.length === 0 ? "Which trip is your first choice?" : left ? (f.votes.length === 1 ? "Now your second choice." : count > 3 ? "One more, if you'd like." : "And your third choice, if you have one.") : "All ranked. Tap a pick to change it.";

  return (
    <Shell back={<Back appOnly />}>
      <div className={css.ballot}>
        <div className={css.ballotTop}><Pic path={top?.path ?? HERO.kapalua.path} alt="" sizes="(max-width: 600px) 100vw, 560px" priority low={!!top} /><span>{top?.name ?? `${HERO.kapalua.name}, ${HERO.kapalua.where}`}{topAt && top?.path.startsWith("/") && <PhotoCredit slug={topAt} />}</span></div>
        <h1>{trip.me ? trip.name : `${captain} invited you to ${trip.name}`}</h1>
        <p className={css.hint}>{count ? "Select your name, share your dates and rank your favorites." : sv ? "Tell us what suits you, and we'll select trips for the whole group. It takes about a minute." : "Select your name and share your details."}{sv?.by ? ` Please reply by ${day(sv.by, { weekday: "long", month: "long", day: "numeric" })}.` : ""}{trip.voteDeadline ? ` Please reply by ${day(trip.voteDeadline, { weekday: "long", month: "long", day: "numeric" })}.` : ""}</p>
        {!trip.me && <p className={css.whoWeAre}><b>About Tour It.</b> We arrange golf trips for groups. Once yours chooses a trip, we find you the best price we can and coordinate the details, before you go and while you&apos;re there.</p>}

        {trip.updates.length > 0 && <div className={css.latest}><h2>Latest from {captain}</h2><UpdateList list={trip.updates.slice(0, 3)} from={captain} /></div>}
        {trip.me && trip.me.votes.length > 0 && <div id="standings" className={css.stand}>
          <h2 className={css.lb}>Your vote is in{chosen ? `, ${chosen.name}` : ""}</h2>
          <p className={css.hint}>{waiting.length ? `Still waiting on ${waiting.join(", ")}.` : "Everyone has voted."} Here&apos;s where it stands.</p>
          {[...trip.options].sort((x, y) => y.points - x.points).map((o) => <div key={o.id} style={{ marginTop: 12 }}><div className={`${css.row} ${css.between}`}><b>{o.destName}</b><span>{o.points} {o.points === 1 ? "point" : "points"}</span></div><div className={css.bar}><i style={{ width: `${(o.points / best) * 100}%` }} /></div></div>)}
        </div>}
        {trip.me && !count && saved && <p id="standings" className={css.done} role="status">Thank you{chosen ? `, ${chosen.name}` : ""}. {sv ? `${sv.replies} of ${sv.size} ${sv.replies === 1 ? "has" : "have"} replied. Once the trips are selected, return to this link to choose your favorites.` : "Come back to this link on this phone to change anything."}</p>}

        <section id="who" className={css.step}>
          <StepHead n={1} done={!noName && (!askEmail || isEmail(f.email))} title={trip.me ? `You're ${trip.me.name}` : soleNew ? "Your details" : "Select your name"} />
          {!trip.me && <div role="group" aria-label="Who are you?">
            {!soleNew && <div className={css.chips}>
              {trip.golfers.map((g) => <button key={g.id} type="button" disabled={g.claimed} aria-pressed={f.golferId === g.id} onClick={() => set({ golferId: g.id, ...g.prefill })}>{g.name}{g.claimed ? " (answered)" : ""}</button>)}
              <button type="button" aria-pressed={f.golferId === NEW} onClick={() => set({ golferId: NEW, homeAirport: null, handicap: null, canMake: {}, unsure: false, suggest: [] })}>I&apos;m not listed</button>
            </div>}
            {f.golferId === NEW && <input className={css.in} style={{ marginTop: 12 }} aria-label="Your name" placeholder="Your name" maxLength={40} value={f.newName} onChange={(e) => set({ newName: e.target.value })} />}
          </div>}
          {askEmail && <div className={css.field}><h3><label htmlFor="email">Your email</label></h3><p className={css.hint}>So we can tell you when it&apos;s time to vote and if plans change. Your group never sees it.</p><input id="email" type="email" inputMode="email" autoComplete="email" required className={css.in} placeholder="you@email.com" maxLength={190} value={f.email} onChange={(e) => set({ email: e.target.value })} /></div>}
          <div className={css.field}><h3>Where are you coming from?</h3><p className={css.hint}>{count ? "So you see your price, not the average." : "So we can price your travel."}</p><PlacePick value={f.homeAirport} ariaLabel="Coming from" onChange={(homeAirport) => set({ homeAirport })} /><AirportPick value={f.homeAirport} onChange={(homeAirport) => set({ homeAirport })} /></div>
        </section>

        <section id="when" className={css.step}>
          <StepHead n={2} done={!needDates && trip.windows.length > 0} title={trip.windows.length ? "When can you go?" : "Any dates in mind?"} />
          <p className={css.askNow}>{trip.windows.length ? `Select every date that works. Each one runs from the day you leave home to the day you're back. ${captain} makes the final choice.` : `${captain} hasn't set dates yet. Please suggest any that suit you.`}</p>
          <div className={css.whens}>
            {trip.windows.map((w) => <button key={w.id} type="button" aria-pressed={f.canMake[w.id] === true} onClick={() => set({ canMake: { ...Object.fromEntries(trip.windows.map((x) => [x.id, f.canMake[x.id] === true])), [w.id]: f.canMake[w.id] !== true }, unsure: false })}>
              <i>{f.canMake[w.id] === true && <Check size={18} strokeWidth={3.2} aria-hidden="true" />}</i><b>{span(w.start, w.end)}</b><small>{[day(w.start, { weekday: "short" }) + " to " + day(w.end, { weekday: "short" }), w.by && `${w.by}'s idea`, w.yes > 0 && `${w.yes} can go`].filter(Boolean).join(", ")}</small>
            </button>)}
            {f.suggest.map((w) => <button key={w.id} type="button" aria-pressed="true" aria-label={`Take off ${span(w.start, w.end)}`} onClick={() => set({ suggest: f.suggest.filter((x) => x.id !== w.id) })}><i><Check size={18} strokeWidth={3.2} aria-hidden="true" /></i><b>{span(w.start, w.end)}</b><small>Your idea</small></button>)}
          </div>
          {trip.windows.length > 0 && <div className={css.chips}>
            <button type="button" aria-pressed={noneWork && !f.suggest.length} onClick={() => set({ canMake: Object.fromEntries(trip.windows.map((w) => [w.id, false])), unsure: false })}>None of these</button>
            <button type="button" aria-pressed={f.unsure} onClick={() => set({ canMake: {}, suggest: [], unsure: true })}>Not sure yet</button>
          </div>}
          {f.suggest.length < 2 && (offer || !trip.windows.length ? <div className={css.field}><h3>{trip.windows.length ? "What would work better?" : "Tap your first and last day"}</h3><RangeCalendar near={trip.windows[0]?.start} windows={[]} onChange={(ws) => { const w = ws.at(-1); if (w) { set({ suggest: [...f.suggest, w], unsure: false }); setOffer(false); } }} /></div>
            : <button type="button" className={css.link} onClick={() => setOffer(true)}>Suggest other dates</button>)}
        </section>

        {count > 0 ? <section id="rank" className={css.step}>
          <StepHead n={3} done={f.votes.length > 0} title={count === 1 ? "Vote for it" : count > 3 ? "Pick your top three" : "Rank the trips"} />
          <p className={css.askNow} role="status">{ask}</p>
          {count > 1 && <ol className={css.slots} aria-label="Your ranking">
            {Array.from({ length: Math.min(3, count) }, (_, i) => (
              <li key={i} data-on={!!f.votes[i]} data-next={i === f.votes.length}><em>{PLACE[i]}</em><span>{f.votes[i] ? nameOf(f.votes[i]) : i === f.votes.length ? "Your pick" : ""}</span></li>
            ))}
          </ol>}
          <div className={css.vote}>
            {trip.options.map((o) => {
              const r = f.votes.indexOf(o.id), pic = tripPhoto(o.destSlug, o.courses), fun = funFor(o.destSlug, o.start, o.end).slice(0, 3);
              const leg = travel(f.homeAirport, o.destAirport, o.airportMin), there = f.homeAirport ? leg.cost : Math.max(0, o.avgCost - o.baseCost), open = trip.windows.length > 1;
              const flight = f.homeAirport ? myFlight(f.homeAirport, o.destAirport, o.start, o.end, o.overnight, open) : groupFlight(o.start, o.end, o.overnight, open);
              return (
                <article key={o.id} className={css.voteCard} data-on={r >= 0}>
                  <div className={css.voteShot}>{pic ? <Pic path={pic.path} alt={pic.name} sizes="(max-width: 600px) 100vw, 520px" /> : <Poster slug={o.destSlug} courses={o.courses} />}{pic && <Emblem slug={o.destSlug} courses={o.courses} />}{r >= 0 && <em>{PLACE[r]} choice</em>}</div>
                  <div className={css.voteMain}>
                    <span><b>{o.destName}</b><br /><span className={css.sm}>{whenText(trip.windows, o.start, o.end)}, {o.courses.length} {o.courses.length === 1 ? "course" : "courses"}</span></span>
                    <span className={css.votePrice}><b>{about(priceFor(o))}</b><br /><span className={css.sm}>{f.homeAirport ? "for you, all in" : "average, all in"}</span></span>
                  </div>
                  {flight && <p className={css.redeye}><MoonStar size={17} strokeWidth={2.4} aria-hidden="true" />{flight}</p>}
                  <TripTags slug={o.destSlug} max={3} />
                  <details><summary>Courses, prices and things to do</summary>
                    <Rounds courses={o.courses} />
                    {o.costs && <><h4>What you&apos;d pay</h4><CostList trip={{ slug: o.destSlug, courses: o.courses, start: o.start, end: o.end }} costs={o.costs} there={there} thereNote={f.homeAirport ? `From ${place(f.homeAirport)?.name}` : "Group average. Add your city above for yours"} totalNote={f.homeAirport ? "For you" : "Average per person"} /></>}
                    <FunList items={fun} notes />
                  </details>
                  <button type="button" className={css.pickBtn} data-on={r >= 0} aria-pressed={r >= 0} aria-label={r >= 0 ? `${o.destName} is your ${PLACE[r]} choice. Tap to undo` : `Make ${o.destName} my ${PLACE[f.votes.length]} choice`} onClick={() => vote(o.id)}>
                    {r >= 0 ? <><Check size={22} strokeWidth={3} aria-hidden="true" />{PLACE[r]} choice<small>Tap to undo</small></> : count === 1 ? "I'm in" : `Make this my ${PLACE[f.votes.length]} choice`}
                  </button>
                </article>
              );
            })}
          </div>
        </section> : sv ? <>
          <section id="budget" className={css.step}>
            <StepHead n={3} done={!!f.maxBudget || f.noBudget} title="What would you like to spend?" />
            <p className={css.hint}>The most you&apos;d be comfortable with for everything: golf, lodging, meals and travel. Your captain and group never see this number.</p>
            <div className={css.row} style={{ marginTop: 12 }}>
              <input id="max" className={css.in} style={{ maxWidth: 190 }} aria-label="Your budget in US dollars" inputMode="numeric" autoComplete="off" placeholder="$2,500" value={f.maxBudget ? usd(f.maxBudget) : ""} onChange={(e) => set({ maxBudget: parseInt(e.target.value.replace(/\D/g, "").slice(0, 5), 10) || null, noBudget: false })} />
              <div className={css.chips} style={{ marginTop: 0, display: "flex" }}><button type="button" aria-pressed={f.noBudget} onClick={() => set({ noBudget: !f.noBudget, maxBudget: null })}>I&apos;d rather not say</button></div>
            </div>
          </section>
          <Wants s={f.survey} set={(p) => set({ survey: { ...f.survey, ...p } })} askWhere={sv.askWhere} n={4} head={(n, title, done, note) => <StepHead n={n || undefined} title={title} done={done} note={note} />} />
        </> : <section className={css.step}><StepHead title="The trips are coming" /><p className={css.hint}>{captain} is still picking. Fill in your part now and vote from this same link later.</p></section>}

        {(trip.canText || trip.me?.answered) && <section className={css.step}>
          <StepHead n={count ? 4 : sv ? undefined : 3} done={!!trip.me?.reach} title={trip.canText ? "Get trip texts" : "Get updates"} note="Optional" />
          <ReachForm id="reach" reach={trip.me?.reach ?? null} canText={trip.canText} textOnly={!trip.me?.answered} draft={reach} busy={busy} note={trip.me?.votes.length ? "We'll tell you which trip wins, and about any changes." : sv ? "We'll let you know when it's time to choose a trip." : "Not ready to vote? We'll remind you before it closes, then tell you which trip wins."} onDraft={setDraft} onSave={(b) => saveReach(b, f.golferId && f.golferId !== NEW ? f.golferId : null)} />
        </section>}

        {!sv && <section className={css.step}>
          <StepHead n={(count ? 5 : 4) - (trip.canText || trip.me?.answered ? 0 : 1)} title={`Help ${captain} out`} note="Optional" />
          <div className={css.field}>
            <h3><label htmlFor="max">The most you&apos;d spend, all in</label></h3>
            <p className={css.hint}>Golf, lodging, food and travel. Private: {captain} only sees how many people each trip works for, never your number.</p>
            <input id="max" className={css.in} style={{ maxWidth: 220 }} inputMode="numeric" autoComplete="off" placeholder="$1,500" value={f.maxBudget ? usd(f.maxBudget) : ""}
              onChange={(e) => set({ maxBudget: parseInt(e.target.value.replace(/\D/g, "").slice(0, 5), 10) || null })} />
          </div>
          <div className={css.field}><h3>Handicap</h3><div style={{ maxWidth: 120 }}><HandicapInput value={f.handicap} ariaLabel="Handicap" onChange={(handicap) => set({ handicap })} /></div></div>
        </section>}

        {err && <p className={css.err} role="alert" style={{ marginBottom: 12 }}>{err}</p>}
        {trip.isCaptainDevice && <Link className={css.link} style={{ display: "block", textAlign: "center", marginTop: 8 }} href={`/plan/${slug}`}>Back to your captain page</Link>}
      </div>
      <div className={css.dock} data-vote="true">
        <div className={css.dockIn}><p aria-live="polite">{next.say}</p><button type="button" className={css.hero} data-ready={next.ready} disabled={busy} onClick={next.run}>{saved && !next.ready && !noName && f.votes.length > 0 && <Check size={24} strokeWidth={3} aria-hidden="true" />}{next.label}</button></div>
      </div>
    </Shell>
  );
}
