"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { showToast } from "@/lib/toast";
import { ListOrdered, Lock, Mail, Megaphone, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { groupFlight, myFlight } from "@/lib/group-trip/flights";
import { about, day, nightsBetween, span, isEmail } from "@/lib/group-trip/format";
import { ideaStart } from "@/lib/group-trip/ideas";
import { DESTINATIONS } from "@/lib/group-trip/allDestinations";
import { funFor, wantedFun } from "@/lib/group-trip/fun";
import { place } from "@/lib/group-trip/places";
import { START_AT } from "@/lib/group-trip/startAt";
import { TRIPS, type AiNote, type BookBy, type CaptainTrip, type DateVotes, type DateWindow, type QuoteView, type TripPick, type Found, type MyTrip } from "@/lib/group-trip/types";

/** Nothing swapped yet. */
const NONE: number[] = Array(TRIPS).fill(0);
import { CaptainBooking } from "./Booking";
import { BookedDetails, type BookedOp, type BookedOpen, type InboxOp } from "./Booked";
import { Play, WrapUp } from "./Play";
import type { PlayOp } from "@/lib/group-trip/play";
import Travel, { type TravelSave } from "./Travel";
import { RangeCalendar } from "./Calendar";
import { landsNextDay } from "@/lib/group-trip/booked";
import PlanBoard, { type PlanOp } from "./PlanBoard";
import { ReachForm, TellGroup, newReach, type ReachDraft } from "./Updates";
import { Replies, StartForm } from "./Survey";
import { shiftDay, todayIn } from "@/lib/group-trip/deadline";
import Reveal from "./Reveal";
import { unlockSound } from "./sound";
import SetupForm, { newGolfer, type Form, zoneHere } from "./SetupForm";
import { allFood } from "@/lib/group-trip/survey";
import { foodNeeds, PLACES } from "@/lib/group-trip/questions";
import { FunList, FunNotes, HeadsUp, RoughNote, Rounds, sharedHeadsUp, TripCard, TripDetail, TripHero } from "./Trips";
import { ConfirmSheet, Shell, api, copyText, message } from "./ui";
import { Back, MyTrips } from "./TopBar";
import css from "./groupTrip.module.css";

type Tab = "setup" | "trips" | "group";
type Matches = { picks: TripPick[]; compared: number; destinations: number; mustPlayMissing: boolean; nearby: string[]; where: string[]; ai: boolean; summary: string };
type Confirm = { title: string; text: string; yes: string; run: () => void };

const DRAFT = "tourit-plan-draft", MINE = "tourit-plan-trips";
const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } };
const write = (k: string, v: unknown) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const blank = (): Form => ({ name: "", answers: { zone: zoneHere() }, windows: [], voteDeadline: null, golfers: [newGolfer(), newGolfer(), newGolfer(), newGolfer()] });

const toForm = (t: CaptainTrip): Form => ({
  name: t.name, answers: t.answers, windows: t.windows, voteDeadline: t.voteDeadline,
  golfers: t.golfers.map((g) => ({ id: g.id, name: g.name, homeAirport: g.homeAirport, handicap: g.handicap, canMake: g.canMake, answered: g.answered })),
});
const payload = (f: Form) => ({ ...f, golfers: f.golfers.filter((g) => g.name.trim()) });
/** More than one set of dates still in play. */
const isOpen = (ws: { start: string; end: string }[]) => ws.filter((w) => w.start && w.end).length > 1;
const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

function reasons(o: { budgetFit: { fits: number; of: number } | null; canMakeIt: number; courses: { rank: number | null; guest: boolean }[]; start: string; end: string }, crew: number, extra?: { longest: number; inSeason: boolean; limit?: number }, rounds = 0) {
  const out: string[] = [];
  const days = o.start && o.end ? nightsBetween(o.start, o.end) + 1 : 0;
  if (days && rounds > days * 2) out.push(`${rounds} rounds in ${days} days is a lot of golf, so rest up`);
  else if (days && rounds > days) out.push("You'd play 36 at least once");
  if (o.budgetFit) out.push(`Fits ${o.budgetFit.fits} of the ${o.budgetFit.of} budgets you have so far`);
  if (o.start && o.canMakeIt < crew) out.push(`${people(crew - o.canMakeIt)} can't make ${span(o.start, o.end)}`);
  const ranked = o.courses.filter((c) => c.rank).length;
  if (ranked) out.push(ranked === 1 ? "One nationally ranked course" : `${ranked} nationally ranked courses`);
  if (extra && extra.longest > 0) out.push(`About ${Math.max(1, Math.round(extra.longest))} ${Math.round(extra.longest) > 1 ? "hours" : "hour"} of travel for the golfer coming farthest${extra.limit && Math.round(extra.longest) > extra.limit ? ", more than you wanted" : ""}`);
  if (o.courses.some((c) => c.guest)) out.push("You'd stay at the resort to play at least one of these");
  if (extra && !extra.inSeason) out.push("It isn't peak season, so the weather could go either way");
  return out;
}

/** Set when a trip was just made, so the next page opens straight into the reveal. */
let justMade = "";
const roundsOf = (t: CaptainTrip) => (typeof t.answers.rounds === "number" ? t.answers.rounds : 3);

export default function Planner({ slug }: { slug?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);
  const [reveal, setReveal] = useState(() => !!slug && justMade === slug);
  const [deal, setDeal] = useState(false);
  const [trip, setTrip] = useState<CaptainTrip | null>(null);
  const [key, setKey] = useState("");
  const [tab, setTab] = useState<Tab>("setup");
  /** The short start, unless the captain wants to answer for everyone. */
  const [email, setEmail] = useState("");
  const [solo, setSolo] = useState(false), [size, setSize] = useState(8), [days, setDays] = useState(5);
  const [fail, setFail] = useState("");
  const [busy, setBusy] = useState(false);
  const [mine, setMine] = useState<MyTrip[]>([]);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [matches, setMatches] = useState<Matches | null>(null);
  const [spot, setSpot] = useState(NONE);
  const [swap, setSwap] = useState(NONE);
  /** The big course he traded out of each trip, and the swap that brings it back. */
  const [traded, setTraded] = useState<Record<number, { name: string; swap: number } | undefined>>({});
  const [sel, setSel] = useState(0);
  const [round, setRound] = useState(0); // bump to have the trips picked again
  const picked = useRef(-1);
  const [stuck, setStuck] = useState(false);
  /** Signed in to Tour It? Null until we know. */
  const [inn, setIn] = useState<boolean | null>(null);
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
      const saved = (read<MyTrip[]>(MINE) ?? []).filter((x) => x?.slug);
      // Trips from the account show up here even on a brand new phone.
      const mineFrom = (here: MyTrip[]) => {
        setMine(here);
        api<{ signedIn: boolean; email: string | null; trips: MyTrip[] }>("/api/group-trips").then((r) => { if (!live) return; if (!slug) setIn(r.signedIn); if (r.email) setEmail((x) => x || r.email!); setMine([...r.trips, ...here.filter((x) => !r.trips.some((y) => y.slug === x.slug))]); }).catch(() => {});
      };
      if (!slug) {
        const d = read<Form>(DRAFT);
        const f = d?.golfers?.length && Array.isArray(d.windows) && d.answers ? d : blank();
        // Tapped a place on the front page. Keep whatever they'd already filled in.
        const ask = new URLSearchParams(window.location.search), play = ask.get("play")?.slice(0, 120), where = ask.get("where");
        // "Plan a trip here" on a course page. The server throws out anything that isn't a place we know.
        const here = play || where ? { trip: "", answers: { ...(play ? { mustPlay: play } : {}), ...(where && PLACES.some((p) => p.options.some((o) => o.name === where)) ? { where: [where] } : {}) } } : null;
        const at = here ?? ideaStart(ask.get("idea")) ?? START_AT.find((x) => x.key === ask.get("start"));
        if (at) {
          const rest = { ...f.answers };
          delete rest.where;
          const ours = !f.name.trim() || DESTINATIONS.some((d) => ideaStart(d.slug)?.trip === f.name) || START_AT.some((x) => x.trip === f.name);
          const g = { ...f, name: ours && at.trip ? at.trip : f.name, answers: { ...rest, ...at.answers } };
          write(DRAFT, g); show(g);
          window.history.replaceState(null, "", window.location.pathname);
        } else show(f);
        mineFrom(saved);
        return;
      }
      try {
        const k = /key=([\w-]+)/.exec(window.location.hash)?.[1];
        if (k) {
          await api(url, { method: "POST", body: { action: "open", key: k } });
          window.history.replaceState(null, "", window.location.pathname);
        }
        const me = () => api<{ ok: boolean; signedIn: boolean }>(url, { method: "POST", body: { action: "account" } });
        let t: CaptainTrip;
        try { t = await load(); }
        catch (e) { // Not this browser's trip. It may be on their account.
          const r = await me().catch(() => null);
          if (live && r) setIn(r.signedIn);
          if (!r?.ok) throw e;
          t = await load();
        }
        if (!live) return;
        if (!t.onAccount) me().then((r) => { if (live) setIn(r.signedIn); }).catch(() => {});
        const here = [{ slug, name: t.name }, ...saved.filter((x) => x.slug !== slug)].slice(0, 12);
        write(MINE, here); mineFrom(here);
        setTab(t.status === "SETUP" && !t.survey ? "trips" : "group");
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

  const again = () => { setSpot(NONE); setSwap(NONE); setTraded({}); setMatches(null); setStuck(false); setSel(0); setDeal(false); setRound((r) => r + 1); };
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
    // A saved answer comes back fast. Only roll the putt for a real wait.
    const slow = fresh ? window.setTimeout(() => { if (live) setReveal(true); }, 600) : 0;
    api<Matches>(`${url}/matches?spot=${spot}&swap=${swap}${fresh ? "&fresh=1" : ""}`)
      .then((m) => { if (live) { picked.current = round; setMatches(m); } })
      .finally(() => clearTimeout(slow))
      .catch((e) => { if (live) { showToast(message(e)); setStuck(true); setReveal(false); } });
    return () => { live = false; clearTimeout(slow); };
  }, [slug, url, tab, status, spot, swap, round]);

  // Swapped in a trip that AI hasn't written up? Get the reason and any
  // warning, one card at a time so saved write-ups never trip over each other.
  const missing = matches?.ai ? matches.picks.findIndex((p) => !p.ai) : -1;
  useEffect(() => {
    if (missing < 0) return;
    const mineOnly = matches;
    let live = true;
    const put = (note: AiNote) => { if (live) setMatches((m) => (m === mineOnly && m ? { ...m, picks: m.picks.map((p, i) => (i === missing ? { ...p, ai: note } : p)) } : m)); };
    api<{ note: AiNote | null }>(`${url}/matches?spot=${spot}&swap=${swap}&note=${missing}`)
      .then((r) => put(r.note ?? mineOnly!.picks[missing].plain))
      .catch(() => put(mineOnly!.picks[missing].plain));
    return () => { live = false; };
    // `spot` and `swap` change before the new trips land, so wait for those.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matches, missing, url]);

  const seeTrips = async () => {
    const f = formRef.current;
    if (!f) return;
    if (!f.golfers[0]?.name.trim()) return showToast("Add your name first. It's the only thing we need.");
    unlockSound();
    setBusy(true);
    try {
      if (slug) {
        await open("trips");
        setBusy(false);
      } else {
        const r = await api<{ slug: string }>("/api/group-trips", { method: "POST", body: { ...payload(f), email } });
        write(DRAFT, null);
        justMade = r.slug;
        router.replace(`/plan/${r.slug}`);
      }
    } catch (e) { showToast(message(e)); setBusy(false); }
  };

  /** Name and email come first, whichever way they start. */
  const knowsMe = () => {
    const miss = !formRef.current?.golfers[0]?.name.trim() ? ["myName", "Please add your name."] : !isEmail(email) ? ["myEmail", email.trim() ? "Please check your email address." : "Please add your email so we can reach you about the trip."] : null;
    if (!miss) return true;
    showToast(miss[1]); document.getElementById(miss[0])?.focus();
    return false;
  };
  const startSurvey = async () => {
    const f = formRef.current;
    if (!f) return;
    if (!knowsMe()) return;
    setBusy(true);
    try {
      const { rounds, where, mustPlay, zone } = f.answers;
      const r = await api<{ slug: string }>("/api/group-trips", { method: "POST", body: { ...payload({ ...f, answers: { rounds, where, mustPlay, zone } }), voteDeadline: null, email, golfers: [f.golfers[0]], crewSize: size, surveyBy: shiftDay(todayIn(), days) } });
      write(DRAFT, null);
      router.replace(`/plan/${r.slug}`);
    } catch (e) { showToast(message(e)); setBusy(false); }
  };

  /** True when it went through. Errors show as a toast. */
  const act = async (action: string, extra: Record<string, unknown> = {}, then?: Tab) => {
    setBusy(true);
    let done = false;
    try {
      await flush();
      const r = await api<{ trip: CaptainTrip }>(url, { method: "POST", body: { action, ...extra } });
      accept(r.trip);
      if (action === "reopen") again();
      if (then) { setTab(then); window.scrollTo({ top: 0 }); }
      done = true;
    } catch (e) { showToast(message(e)); if (action === "send") again(); }
    setBusy(false);
    return done;
  };

  const removeGolfer = (id: string) => {
    const f = formRef.current;
    if (!f) return;
    const g = f.golfers.find((x) => x.id === id);
    const drop = () => change({ ...formRef.current!, golfers: formRef.current!.golfers.filter((x) => x.id !== id) });
    if (!trip?.golfers.some((x) => x.id === id)) { drop(); if (slug && g?.name.trim()) act("removeGolfer", { id }); return; }
    setConfirm({ title: `Take ${g?.name || "this golfer"} off the trip?`, text: "Their answers and vote go too.", yes: "Remove", run: () => { drop(); act("removeGolfer", { id }); } });
  };

  const overlay = reveal && !fail && <Reveal key="reveal" name={trip?.name || form?.name || "your group"} ready={!!matches || !!(trip && trip.status !== "SETUP")} onDone={() => { justMade = ""; setDeal(true); setReveal(false); }} />;
  if (fail) return (
    <Shell back={<Back />}><h1>We can&apos;t open this trip</h1><p className={css.lead}>{fail}</p>
      {inn === false && <p className={css.lead}>Is it yours? Sign in with the Tour It account you made it with, or open it in the browser you made it in.</p>}
      {inn && <p className={css.lead}>It isn&apos;t on the account you&apos;re signed in to. Open it once in the browser you made it in, and it&apos;ll be added to your account.</p>}
      <div className={css.row} style={{ marginTop: 20 }}>{inn === false && <Link className={css.btn} href={`/login?next=${encodeURIComponent(`/plan/${slug}`)}`}>Sign in</Link>}<Link className={inn === false ? css.ghost : css.btn} style={{ textDecoration: "none" }} href={`/t/${slug}`}>Go to the group page</Link><Link className={css.ghost} style={{ textDecoration: "none" }} href="/plan">Plan a new trip</Link></div></Shell>
  );
  if (!form || (slug && !trip)) return <><Shell back={<Back />}><p className={css.mut} role="status">Loading your trip</p></Shell>{overlay}</>;

  /** Save what they typed before leaving for another trip. */
  const go = async (href: string) => { try { await flush(); } catch {} router.push(href); };
  const nav = slug && (
    <nav className={css.tabs} aria-label="Trip">
      {((trip?.survey ? ["group", "trips", "setup"] : ["setup", "trips", "group"]) as Tab[]).map((t) => <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => open(t)}>{{ setup: trip?.survey ? "Details" : "Setup", trips: "Trips", group: "Group" }[t]}</button>)}
    </nav>
  );

  return (<>
    <Shell back={<Back onBack={!slug && solo ? () => { setSolo(false); window.scrollTo({ top: 0 }); } : undefined} />}
      nav={<>{nav}{mine.length > 0 ? <MyTrips trips={mine} here={slug} onGo={go} /> : !slug && inn === false && <Link className={css.signIn} href="/login?next=/plan" replace>Sign in</Link>}</>} wide={tab === "setup" && (!!slug || solo)}>
      {trip && !trip.onAccount && inn === false && !trip.email && tab !== "setup" && <p className={css.onlyHere}>Only this browser can open your trip. <Link href={`/login?next=${encodeURIComponent(`/plan/${slug}`)}`}>Sign in</Link> to get in from anywhere.</p>}
      {tab === "setup" && !slug && !solo && <StartForm form={form} change={change} email={email} setEmail={setEmail} size={size} setSize={setSize} days={days} setDays={setDays} busy={busy} onStart={startSurvey} onSolo={() => { if (!knowsMe()) return; setSolo(true); window.scrollTo({ top: 0 }); }} />}
      {tab === "setup" && (slug || solo) && <>
        {trip?.survey && trip.status === "SETUP" && <p className={css.warn}>We use your group&apos;s answers for anything you leave blank here.</p>}
        <SetupForm form={form} change={change} busy={busy} onSeeTrips={seeTrips} onRemoveGolfer={removeGolfer} status={trip?.status ?? "NEW"} />
      </>}
      {tab === "trips" && trip && (trip.status === "SETUP"
        ? <Choose trip={trip} deal={deal} m={matches} stuck={stuck} onAgain={again} sel={sel} setSel={setSel} busy={busy} onSetup={() => open("setup")}
            onSwap={(i) => { setSel(i); setTraded((t) => ({ ...t, [i]: undefined })); setSwap((s) => s.map((x, j) => (j === i ? x + 1 : x))); }}
            traded={traded} onEasier={(i, to, name) => { setSel(i); setTraded((t) => ({ ...t, [i]: name ? { name, swap: swap[i] } : undefined })); setSwap((s) => s.map((x, j) => (j === i ? to : x))); }}
            onSpot={(i) => { setSel(i); setTraded((t) => ({ ...t, [i]: undefined })); setSwap((s) => s.map((x, j) => (j === i ? 0 : x))); setSpot((s) => s.map((x, j) => (j === i ? x + 1 : x))); }}
            onSend={() => act("send", { spot, swap, seen: matches?.picks.map((p) => p.destSlug) }, "group")} />
        : <Sent trip={trip} sel={sel} setSel={setSel} onReopen={() => setConfirm({ title: "Start over with new trips?", text: "This clears every vote. Everyone's dates, cities and budgets stay.", yes: "Clear votes and start over", run: () => act("reopen", {}, "trips") })} />)}
      {tab === "group" && trip && <Group trip={trip} captainKey={key} busy={busy} onTrips={() => open("trips")}
        onAsk={(b) => act("askQuotes", b)}
        onChoose={(q) => setConfirm({ title: `Go with ${q.company}?`, text: `We'll tell ${q.company} and you'll sort out the deposit and tee times with them on this page. You don't owe anything until you book with them.`, yes: `Go with ${q.company}`, run: () => act("chooseQuote", { id: q.id }) })}
        onDates={(w) => act("addDates", { window: w }).then((ok) => { if (ok) showToast("Added. Ask the group if it works for them.", "success"); })}
        onLock={(id, name, w) => setConfirm({ title: w ? `${name}, ${span(w.start, w.end)}?` : `Lock in ${name}?`, text: `${w?.no.length ? `${listNames(w.no)} can't make those dates. ` : ""}${w?.waiting.length ? `We haven't heard from ${listNames(w.waiting)} on dates yet. ` : ""}Voting closes and everyone sees the plan. You can reopen it later.`, yes: "Lock it in", run: () => act("lock", { id, windowId: w?.id }) })}
        onUnlock={() => (trip.booked.length ? setConfirm({ title: "Reopen the vote?", text: "You've got things booked on this trip. They come off the page while the group votes, and come back if you lock this same trip in again.", yes: "Reopen the vote", run: () => act("unlock") }) : act("unlock"))}
        onEmail={(email) => act("emailLink", { email }).then((ok) => { if (ok) showToast("Sent. Check your inbox for your captain link.", "success"); })}
        onExtend={() => act("extendVote", { days: 2 })}
        onWay={(by) => act("bookBy", { by })} onPlan={(op) => act("plan", op)} onBook={(op) => act("booked", op)} onInbox={(op) => act("inbox", op)} onRead={async (text) => (await api<{ found: Found }>(url, { method: "POST", body: { action: "readBooking", text } })).found}
        onBack={() => setConfirm({ title: "Run it back?", text: "We'll start a new trip with the same crew, the same answers and dates a year later. Change anything you like before you send it out. This trip stays as it is.", yes: "Start next year's trip", run: async () => {
          setBusy(true);
          try { window.location.assign(`/plan/${(await api<{ slug: string }>(url, { method: "POST", body: { action: "again" } })).slug}`); } catch (e) { showToast(message(e)); setBusy(false); }
        } })}
        onPlay={async (op) => {
          setBusy(true);
          try { accept((await api<{ trip: CaptainTrip }>(`${url}/play`, { method: "POST", body: { ...op, asCaptain: true } })).trip); setBusy(false); return true; }
          catch (e) { showToast(message(e)); setBusy(false); return false; }
        }}
        onTravel={async (b) => {
          setBusy(true);
          try { accept((await api<{ trip: CaptainTrip }>(`${url}/travel`, { method: "POST", body: { ...b, asCaptain: true } })).trip); setBusy(false); return true; }
          catch (e) { showToast(message(e)); setBusy(false); return false; }
        }} onSay={(id, text) => act("askCompany", { id, text })} onTell={(text) => act("tellGroup", { text })} onReach={async (b) => {
          setBusy(true);
          try { accept((await api<{ trip: CaptainTrip }>(`${url}/updates`, { method: "POST", body: { ...b, asCaptain: true } })).trip); showToast(b.by === "off" ? "Turned off." : b.by === "text" ? "You're in. We just texted you." : "You're in. Check your inbox.", "success"); setBusy(false); return true; }
          catch (e) { showToast(message(e)); setBusy(false); return false; }
        }}
        onReset={(id, name) => setConfirm({ title: `Reset ${name}?`, text: "Use this if the wrong person tapped this name. It clears the vote and budget so the right person can answer.", yes: `Reset ${name}`, run: () => act("resetGolfer", { id }) })} />}
      {confirm && <ConfirmSheet title={confirm.title} text={confirm.text} yes={confirm.yes} onClose={() => setConfirm(null)} onYes={() => { const c = confirm; setConfirm(null); c.run(); }} />}
    </Shell>
    {overlay}
  </>);
}

function Choose({ trip, deal, m, stuck, onAgain, sel, setSel, busy, traded, onSwap, onEasier, onSpot, onSend, onSetup }: {
  trip: CaptainTrip; deal: boolean; m: Matches | null; stuck: boolean; onAgain: () => void; sel: number; setSel: (i: number) => void; busy: boolean; onSwap: (i: number) => void; traded: Record<number, { name: string; swap: number } | undefined>; onEasier: (i: number, swap: number, name?: string) => void; onSpot: (i: number) => void; onSend: () => void; onSetup: () => void;
}) {
  if (!m) return stuck
    ? <><h1>That didn&apos;t load</h1><p className={css.lead}>Your answers are saved.</p><button type="button" className={css.btn} style={{ marginTop: 20 }} onClick={onAgain}>Try again</button></>
    : <p className={css.mut} role="status">Finding trips</p>;
  if (!m.picks.length) return <><h1>Nothing fits yet</h1><p className={css.lead}>Try more regions, fewer rounds, or taking a course off your already-played list.</p><button type="button" className={css.btn} style={{ marginTop: 20 }} onClick={onSetup}>Back to setup</button></>;
  const i = Math.min(sel, m.picks.length - 1), p = m.picks[i], crew = trip.golfers.length;
  const limit = typeof trip.answers.fly === "number" ? trip.answers.fly : undefined;
  const said = sharedHeadsUp(m.picks.map((x) => (x.ai ?? x.plain).headsUp));
  return (
    <>
      <h1>Selected for {trip.name}</h1>
      {trip.survey && <p className={css.lead}>Based on {trip.survey.replies} of {trip.survey.size} replies.</p>}
      {m.summary && <p className={css.lead} style={{ color: "var(--ink)" }}>{m.summary}</p>}
      <p className={css.lead}>Chosen from {m.compared.toLocaleString("en-US")} combinations across {m.destinations} {m.destinations === 1 ? "destination" : "destinations"}.</p>
      {!m.ai && !!(trip.answers.notes || trip.answers.eventWho) && <p className={css.warn}>We haven&apos;t read the notes you typed in yet, so these only go by the answers you tapped. <button type="button" className={css.link} onClick={onAgain}>Try again</button></p>}
      {m.nearby.length > 0 && <p className={css.warn}>{listNames(m.where)} only {m.where.length > 1 ? "have" : "has"} {m.picks.length - m.nearby.length === 1 ? "one golf area" : `${["no", "one", "two", "three"][m.picks.length - m.nearby.length]} golf areas`} that {m.picks.length - m.nearby.length === 1 ? "fits" : "fit"}, so we added {listNames(m.nearby)}, {m.nearby.length > 1 ? "the closest ones" : "the closest one"} to it.</p>}
      {m.mustPlayMissing && <p className={css.warn}>We don&apos;t have {String(trip.answers.mustPlay)} in our trip areas yet, so these don&apos;t include it.</p>}
      {said && <HeadsUp>{said}</HeadsUp>}
      <div className={css.opts} data-n={m.picks.length}>
        {m.picks.map((x, j) => (
          <TripCard key={x.destSlug} tag={x.label} slug={x.destSlug} name={x.destName} start={x.start} end={x.end} avg={x.avgCost} courses={x.courses} rounds={roundsOf(trip)} ai={x.ai ?? x.plain} over={typeof trip.answers.target === "number" ? Math.round((x.avgCost - trip.answers.target) / 25) * 25 : 0} writing={m.ai && !x.ai} said={said} flight={groupFlight(x.start, x.end, x.overnight, isOpen(trip.windows))} dates={trip.windows} fun={x.fun} on={j === i} index={j} deal={deal} onPick={() => setSel(j)} easier={{ at: x.easier, go: (to, from) => onEasier(j, to, from), undo: traded[j] && { name: traded[j]!.name, go: () => onEasier(j, traded[j]!.swap) } }}
            why={reasons(x, crew, { longest: x.longestHours, inSeason: x.inSeason, limit }, roundsOf(trip))}>
            <button type="button" className={css.ghost} aria-pressed={j === i} onClick={() => { setSel(j); document.getElementById("prices")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>See prices</button>
            <button type="button" className={css.link} disabled={x.variants < 2} onClick={() => onSwap(j)}>Swap courses</button>
            <button type="button" className={css.link} onClick={() => onSpot(j)}>New spot</button>
          </TripCard>
        ))}
      </div>
      <RoughNote trips={m.picks} /><FunNotes items={m.picks.flatMap((x) => x.fun)} />
      <div id="prices" className={css.anchor} />
      <TripDetail key={p.destSlug} trip={{ slug: p.destSlug, courses: p.courses, start: p.start, end: p.end }} destName={p.destName} destAirport={p.destAirport} airportMin={p.airportMin} base={p.baseCost} costs={p.costs} golfers={trip.golfers} overnight={p.overnight} open={trip.status !== "LOCKED" && isOpen(trip.windows)} />
      <div className={css.dock} data-hero="true">
        <div className={css.dockIn}>
          <p className={css.wideOnly}><b>Ready to share?</b> Your group ranks them{trip.windows.length > 1 ? " and confirms dates" : ""}. You make the final call.</p>
          <button type="button" className={css.hero} data-ready="true" disabled={busy} onClick={onSend}><Send size={24} strokeWidth={2.5} aria-hidden="true" />{busy ? "Sending" : "Send to the group"}</button>
        </div>
      </div>
    </>
  );
}

const funOf = (o: { destSlug: string; start: string; end: string }, t: CaptainTrip) =>
  funFor(o.destSlug, o.start, o.end, wantedFun(t.answers)).slice(0, 3);

function Sent({ trip, sel, setSel, onReopen }: { trip: CaptainTrip; sel: number; setSel: (i: number) => void; onReopen: () => void }) {
  const i = Math.min(sel, trip.options.length - 1), p = trip.options[i];
  if (!p) return null;
  const said = sharedHeadsUp(trip.options.map((x) => x.ai?.headsUp));
  return (
    <>
      <h1>{trip.status === "LOCKED" ? "The trips you voted on" : "What the group is voting on"}</h1>
      <p className={css.lead}>These are set while everyone votes. You can start over any time.</p>
      {said && <HeadsUp>{said}</HeadsUp>}
      <div className={css.opts} data-n={trip.options.length}>
        {trip.options.map((x, j) => (
          <TripCard key={x.id} tag={x.id === trip.pickedOptionId ? "Locked in" : x.label} slug={x.destSlug} name={x.destName} start={x.start} end={x.end} avg={x.avgCost} courses={x.courses} rounds={roundsOf(trip)} ai={x.ai} said={said} flight={groupFlight(x.start, x.end, x.overnight, trip.status !== "LOCKED" && isOpen(trip.windows))} dates={trip.status === "LOCKED" ? [] : trip.windows} fun={funOf(x, trip)} on={j === i} index={j} onPick={() => setSel(j)} why={reasons(x, trip.golfers.length, undefined, roundsOf(trip))}>
            <button type="button" className={css.ghost} aria-pressed={j === i} onClick={() => { setSel(j); document.getElementById("prices")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>See prices</button>
          </TripCard>
        ))}
      </div>
      <RoughNote trips={trip.options} /><FunNotes items={trip.options.flatMap((x) => funOf(x, trip))} />
      <div id="prices" className={css.anchor} />
      <TripDetail key={p.destSlug} trip={{ slug: p.destSlug, courses: p.courses, start: p.start, end: p.end }} destName={p.destName} destAirport={p.destAirport} airportMin={p.airportMin} base={p.baseCost} costs={p.costs} golfers={trip.golfers} overnight={p.overnight} open={trip.status !== "LOCKED" && isOpen(trip.windows)} />
      <button type="button" className={css.ghost} style={{ marginTop: 26 }} onClick={onReopen}>Start over with new trips</button>
    </>
  );
}

/** Names in a sentence: "Kev", "Kev and Tyler", "Kev, Tyler and Mo". */
const listNames = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

function Group({ trip, captainKey, busy, onLock, onDates, onUnlock, onReset, onTrips, onAsk, onChoose, onEmail, onExtend, onWay, onPlan, onBook, onInbox, onRead, onTravel, onPlay, onBack, onSay, onTell, onReach }: {
  trip: CaptainTrip; captainKey: string; busy: boolean; onAsk: (b: { email: string; note: string; food: string; agree: boolean }) => void; onChoose: (q: QuoteView) => void; onLock: (id: string, name: string, w: DateVotes | null) => void; onDates: (w: DateWindow) => void; onUnlock: () => void; onReset: (id: string, name: string) => void; onTrips: () => void;
  onEmail: (email: string) => void; onExtend: () => void; onWay: (by: BookBy) => void; onPlan: (op: PlanOp) => Promise<boolean>; onSay: (id: string, text: string) => Promise<boolean>;
  onBook: (op: BookedOp) => Promise<boolean>; onInbox: (op: InboxOp) => Promise<boolean>; onRead: (text: string) => Promise<Found>; onTravel: (b: TravelSave) => Promise<boolean>; onPlay: (op: PlayOp) => Promise<boolean>; /** Same crew, next year. */ onBack: () => void;
  onTell: (text: string) => Promise<boolean>; onReach: (b: ReachDraft | { by: "off" }) => Promise<boolean>;
}) {
  const [booking, setBooking] = useState<BookedOpen>(null);
  const [whenId, setWhen] = useState<string | null>(null), [addDate, setAddDate] = useState(false);
  const [reach, setReach] = useState<ReachDraft>(() => newReach(trip.canText));
  const [email, setEmail] = useState(trip.email ?? "");
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const link = `${origin}/t/${trip.slug}`;
  const voted = trip.golfers.filter((g) => g.voted).length, crew = trip.golfers.length;
  const picked = trip.options.find((o) => o.id === trip.pickedOptionId);
  const best = Math.max(0, ...trip.options.map((o) => o.points));
  const leaders = trip.options.filter((o) => best > 0 && o.points === best);
  const by = trip.voteDeadline && !trip.voteClosed ? ` by ${day(trip.voteDeadline, { weekday: "long", month: "long", day: "numeric" })}` : "";
  const text = picked
    ? `${trip.name} is confirmed: ${picked.destName}, ${span(picked.start, picked.end)}. The full itinerary is here:\n${link}`
    : trip.options.length
      ? `${trip.name}: here are our options, with estimated cost per person.\n\n${trip.options.map((o) => `${o.destName}, ${about(o.avgCost)}`).join("\n")}\n\nPlease share your dates and rank your favorites${by}.\n${link}`
      : `${trip.name}: please add where you're traveling from, the dates that work and your budget, which stays private.\n${link}`;
  const waiting = trip.golfers.filter((g) => !g.isCaptain && (trip.options.length ? !g.voted : !g.answered)).map((g) => g.name);
  const nudge = waiting.length
    ? `${trip.name}: we're waiting on ${listNames(waiting)}. Please ${trip.options.length ? "rank your favorites" : "add your details"}${by}.\n${link}`
    : "";
  const share = async (t: string) => {
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e instanceof DOMException && e.name === "AbortError") return; } }
    showToast((await copyText(t)) ? "Copied. Paste it in the group chat." : "Couldn't copy. Press and hold the link instead.", "success");
  };
  const send = () => share(text);
  const allIn = crew > 0 && trip.options.length > 0 && voted === crew;
  const leader = leaders.length === 1 ? leaders[0] : null;
  // The dates most people can make, until the captain picks others.
  const top = [...trip.dates].sort((a, b) => b.yes.length - a.yes.length || a.no.length - b.no.length || (a.start < b.start ? -1 : 1))[0] ?? null;
  const when = trip.dates.find((w) => w.id === whenId) ?? top;
  const copyLink = async () => showToast((await copyText(link)) ? "Copied. Paste it in the group chat." : "Couldn't copy. Press and hold the link instead.", "success");
  const captainLink = async () => {
    const ok = await copyText(`${origin}/plan/${trip.slug}#key=${captainKey}`);
    showToast(ok ? "Captain link copied. Keep it to yourself." : "Couldn't copy the link on this browser.", ok ? "success" : "error");
  };
  const keep = (
      <div className={css.q} style={{ marginTop: 22 }}>
        <h2 className={css.lb} style={{ fontSize: 24 }}>{trip.email ? "Your captain link is saved" : "Don't lose this trip"}</h2>
        <p className={css.hint}>{trip.email ? `We sent it to ${trip.email}. Send it again or to a new address any time.` : "We'll email you your captain link so you can open the trip from any phone or computer. We'll also remind you when voting is about to close. The group never sees your email."}</p>
        <div className={css.keep}>
          <input className={css.in} type="email" autoComplete="email" aria-label="Your email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="button" className={trip.email ? css.ghost : css.btn} disabled={busy || !email.trim()} onClick={() => onEmail(email.trim())}><Mail size={18} strokeWidth={2.4} aria-hidden="true" />{trip.email ? "Send it again" : "Email me my link"}</button>
        </div>
        {trip.canText && <div style={{ marginTop: 26 }}>
          <h2 className={css.lb} style={{ fontSize: 24 }}>Your texts</h2>
          <ReachForm id="myreach" reach={trip.reach} canText draft={reach} busy={busy} note="We'll text you when prices come in, when a company needs an answer and when voting is about to close." onDraft={setReach} onSave={onReach} />
        </div>}
      </div>
  );
  if (trip.survey && trip.status === "SETUP") return (
    <>
      <Replies trip={trip} link={link} busy={busy} onShare={share} onTrips={onTrips} onCopy={copyLink} onCaptainLink={captainLink} />
      {keep}
      <section style={{ marginTop: 34 }}>
        <h2>Your group</h2>
        {trip.golfers.map((g) => (
          <div key={g.id} className={css.person}>
            <span><b>{g.name}</b> <span className={`${css.mut} ${css.sm}`}>{place(g.homeAirport)?.name ?? "no city yet"}</span></span>
            <span className={css.row}><span className={css.sm}>{g.answered ? "Replied" : "Waiting"}</span>{g.claimed && <button type="button" className={`${css.link} ${css.sm}`} aria-label={`Reset ${g.name}`} onClick={() => onReset(g.id, g.name)}>Reset</button>}</span>
          </div>
        ))}
      </section>
    </>
  );
  const days = trip.plan?.days ?? [], mates = trip.golfers.map((g) => ({ id: g.id, name: g.name, handicap: g.handicap, free: true })), won = trip.quotes?.list.find((x) => x.status === "CHOSEN");
  const tell = async (t: string) => { if (!trip.golfers.some((g) => g.reach && !g.isCaptain)) { share(`${trip.name}: ${t} ${link}`); return; } if (await onTell(t)) showToast("Sent to everyone who signed up.", "success"); };
  const booked = picked && <BookedDetails booked={trip.booked} days={days} courses={picked.courses} rounds={roundsOf(trip)} where={trip.town ?? picked.destName} busy={busy} open={booking} onOpen={setBooking} crew={trip.golfers.map((g) => ({ id: g.id, name: g.name }))} address={trip.address} company={trip.quotes?.list.find((x) => x.status === "CHOSEN")?.company ?? null} inbox={trip.inbox} onAct={onBook} onInbox={onInbox} onRead={onRead} onTell={tell} />;
  return (
    <>
      {picked ? <TripHero slug={picked.destSlug} courses={picked.courses} title={`It's ${picked.destName}`} sub={`${span(picked.start, picked.end)}, ${about(picked.avgCost)} a person`} /> : <>
            <h1>{trip.options.length ? `${voted} of ${crew} have voted` : "Invite your group"}</h1>
      <p className={css.lead}>{trip.options.length ? `Share one link with your group.${trip.voteDeadline && !trip.voteClosed ? ` Vote by ${day(trip.voteDeadline, { weekday: "long", month: "long", day: "numeric" })}.` : ""}` : "Share the link to gather cities, dates and private budgets. Once you've chosen your trips, the same link opens the vote."}</p>
      </>}
      {trip.play && <WrapUp play={trip.play} crew={mates}><button type="button" className={css.btn} disabled={busy} onClick={onBack}>Run it back next year</button></WrapUp>}
      {!picked && trip.voteClosed && (
        <div className={css.banner} role="status">
          <p><b>Voting closed {trip.voteDeadline ? day(trip.voteDeadline, { month: "long", day: "numeric" }) : ""}.</b> {leader ? `${leader.destName} won with ${leader.points} ${leader.points === 1 ? "point" : "points"}. Lock it in below.` : best > 0 ? "It's a tie at the top, so it's your call." : "Nobody voted, so it's your call."}{voted > 0 && voted < crew ? ` ${crew - voted} of ${crew} didn't vote.` : ""}</p>
          <button type="button" className={css.ghost} disabled={busy} onClick={onExtend}>Give them 2 more days</button>
        </div>
      )}
      {!picked && !trip.voteClosed && allIn && (
        <div className={css.banner} role="status"><p><b>Everyone&apos;s voted.</b> {leader ? `${leader.destName} is out in front. Lock it in below when you're ready.` : "It's a tie at the top, so it's your call."}</p></div>
      )}
      {!picked && !trip.voteClosed && trip.options.length > 0 && (
        <ol className={css.how}>
          <li><h3>Share the link</h3><p>It opens straight to the vote.</p><button type="button" className={css.btn} onClick={send}><Send size={18} strokeWidth={2.4} aria-hidden="true" />Share the link</button></li>
          <li><h3>Everyone votes</h3><p>Dates first, then favorites. That includes you.</p><Link className={css.btn} href={`/t/${trip.slug}`}><ListOrdered size={18} strokeWidth={2.4} aria-hidden="true" />{trip.golfers.some((g) => g.isCaptain && g.voted) ? "Change my vote" : "Cast my vote"}</Link></li>
          <li><h3>You decide</h3><p>Confirm the trip and the dates.</p><button type="button" className={css.btn} onClick={() => document.getElementById("votes")?.scrollIntoView({ behavior: "smooth", block: "start" })}><Lock size={18} strokeWidth={2.4} aria-hidden="true" />See the votes</button></li>
        </ol>
      )}
      <div className={css.links}>
        <input className={css.in} readOnly aria-label="Group link" value={link} onFocus={(e) => e.currentTarget.select()} />
        {trip.options.length > 0 && !picked
          ? <button type="button" className={css.ghost} onClick={copyLink}>Copy group link</button>
          : <button type="button" className={css.btn} onClick={send}>Share the link</button>}
        {(picked || !trip.options.length) && <Link className={css.ghost} href={`/t/${trip.slug}`}>{picked ? "See the group page" : "Answer for yourself"}</Link>}
        <button type="button" className={css.ghost} title="Run the trip from another phone or computer. Keep it to yourself." onClick={captainLink}>Copy captain link</button>
      </div>
      {!picked && keep}
      {picked && <TellGroup golfers={trip.golfers} updates={trip.updates} busy={busy} onTell={onTell} onShare={(t) => share(`${trip.name}: ${t} ${link}`)} />}
      {picked && (trip.booked.length > 0 || trip.inbox.length > 0) && booked}
      {picked && <CaptainBooking trip={trip} picked={picked} busy={busy} onWay={onWay} onAsk={onAsk} onChoose={onChoose} onSay={onSay} />}
      {picked && !trip.booked.length && !trip.inbox.length && booked}
      {picked && <Travel golfers={trip.golfers.map((g) => ({ id: g.id, name: g.name, free: true }))} legs={trip.travel} me={trip.golfers.find((g) => g.isCaptain)?.id ?? null} captain address={trip.address} note={myFlight(trip.golfers.find((g) => g.isCaptain)?.homeAirport, picked.destAirport, picked.start, picked.end, picked.overnight)} days={days} overnight={landsNextDay(trip.plan)} airport={picked.destAirport} busy={busy}
        onSave={onTravel} onAsk={(w) => share(`${trip.name}: ${listNames(w)}, please add your arrival times so we can arrange rides.\n${link}`)} />}
      {picked && trip.plan && <PlanBoard plan={trip.plan} busy={busy} captain="You" food={allFood(foodNeeds(trip.answers), trip.survey?.food ?? [])} onPlan={onPlan} onBooked={setBooking} />}
      {picked && trip.play && <Play play={trip.play} crew={mates} me={trip.golfers.find((g) => g.isCaptain)?.id ?? null} captain busy={busy} start={picked.start} deposit={won?.offer?.deposit ? { title: `Deposit to ${won.company}`, amount: won.offer.deposit } : null} onPlay={onPlay} />}
      {!picked && trip.options.length > 0 && <TellGroup golfers={trip.golfers} updates={trip.updates} busy={busy} onTell={onTell} onShare={(t) => share(`${trip.name}: ${t} ${link}`)} />}
      <div className={css.split}>
        <section id="votes" className={css.anchor}>
          <h2>{picked ? "The rounds" : "Votes so far"}</h2>
          {picked && <div className={css.panel}><Rounds courses={picked.courses} /><FunList items={funOf(picked, trip)} notes /></div>}
          {!trip.options.length && <><p className={css.mut} style={{ margin: "8px 0 16px" }}>No trips to vote on yet.</p><button type="button" className={css.btn} onClick={onTrips}>Pick trips</button></>}
          {!picked && trip.options.length > 0 && <>
            <p className={`${css.mut} ${css.sm}`} style={{ margin: "6px 0 14px" }}>A first choice is worth 3 points, second 2, third 1.{leaders.length > 1 ? " It's a tie at the top, so it's your call." : ""}</p>
            {trip.options.map((o) => (
              <div key={o.id} className={css.result}>
                <div className={`${css.row} ${css.between}`}><b>{o.destName}</b><span>{o.points} {o.points === 1 ? "point" : "points"}</span></div>
                <div className={css.bar}><i style={{ width: `${best ? (o.points / best) * 100 : 0}%` }} /></div>
                <div className={`${css.row} ${css.between}`}>
                  <span className={`${css.mut} ${css.sm}`}>{o.firsts} first {o.firsts === 1 ? "choice" : "choices"}{o.budgetFit ? `. Works for ${o.budgetFit.fits} of ${o.budgetFit.of} budgets` : ""}</span>
                  <button type="button" className={leaders.length === 1 && leaders[0].id === o.id ? css.btn : css.ghost} disabled={busy} onClick={() => onLock(o.id, o.destName, when)}><Lock size={18} strokeWidth={2.4} aria-hidden="true" />Lock this in</button>
                </div>
              </div>
            ))}
          </>}
          {!picked && trip.options.length > 0 && <div className={css.dates}>
            <h3>{trip.dates.length > 1 ? "Which dates?" : "The dates"}</h3>
            <p className={`${css.mut} ${css.sm}`}>{trip.dates.length ? "Your group says which ones work. Tap the one you want to go with." : "Nobody has put up any dates yet."}</p>
            {trip.dates.map((w) => (
              <button key={w.id} type="button" aria-pressed={when?.id === w.id} onClick={() => setWhen(w.id)}>
                <span><b>{span(w.start, w.end)}</b>{w.by && <small>{w.by}&apos;s idea</small>}</span>
                <span><b>{w.yes.length} of {crew}</b><small>{[w.no.length && `${listNames(w.no)} can't`, w.waiting.length && `${w.no.length ? "waiting" : "Waiting"} on ${listNames(w.waiting)}`].filter(Boolean).join(", ") || "Everyone's in"}</small></span>
              </button>
            ))}
            {addDate ? <RangeCalendar near={trip.dates[0]?.start} windows={[]} onChange={(ws) => { const w = ws.at(-1); if (w) { onDates(w); setAddDate(false); } }} /> : <button type="button" className={css.link} onClick={() => setAddDate(true)}>Add more dates</button>}
          </div>}
          {picked && <button type="button" className={css.ghost} style={{ marginTop: 18 }} disabled={busy} onClick={onUnlock}>Reopen the vote</button>}
        </section>
        <section>
          <h2>The crew</h2>
          {nudge && !picked && !trip.voteClosed && <button type="button" className={css.ghost} style={{ margin: "10px 0 6px" }} onClick={() => share(nudge)}><Megaphone size={18} strokeWidth={2.4} aria-hidden="true" />Nudge {waiting.length === 1 ? waiting[0] : `the ${waiting.length} who haven't`}</button>}
          {!picked && <p className={`${css.mut} ${css.sm}`} style={{ margin: "6px 0 8px" }}>{trip.budgetsIn} of {crew} set a private max. You&apos;ll see how many each trip works for once 3 have, never whose number is whose.</p>}
          {trip.golfers.map((g) => (
            <div key={g.id} className={css.person}>
              <span><b>{g.name}</b> <span className={`${css.mut} ${css.sm}`}>{place(g.homeAirport)?.name ?? "no city yet"}{g.reach ? `, gets ${g.reach === "text" ? "texts" : "emails"}` : ""}</span></span>
              <span className={css.row}>{!picked && <span className={css.sm}>{g.voted ? "Voted" : g.answered ? "Answered, no vote yet" : "Waiting"}</span>}
                {g.claimed && trip.status !== "LOCKED" && <button type="button" className={`${css.link} ${css.sm}`} aria-label={`Reset ${g.name}`} onClick={() => onReset(g.id, g.name)}>Reset</button>}</span>
            </div>
          ))}
          {picked && keep}
        </section>
      </div>
    </>
  );
}
