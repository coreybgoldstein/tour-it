"use client";

import { useEffect, useState } from "react";
import { usd } from "@/lib/group-trip/format";
import { showToast } from "@/lib/toast";
import type { CompanyBooking, CostLine, Found, Offer, Talk } from "@/lib/group-trip/types";
import { CompanyBookings, type BookedOp } from "./Booked";
import { CostIcon } from "./icons";
import Thread from "./Thread";
import { Shell, api, message } from "./ui";
import { day } from "@/lib/group-trip/format";
import css from "./groupTrip.module.css";

type Brief = { where: string; area: string; dates: string; nights: number; lands?: string; golfers: number; rounds: number; courses: string[]; wants: { label: string; value: string }[]; note: string | null };
type View = { company: string; brief: Brief; offer: Offer | null; extras: string[]; state: "open" | "quoted" | "passed" | "closed" | "won"; talk: Talk[]; booking: CompanyBooking | null };
type Kind = CostLine["kind"];
const COVERS: [Kind, string][] = [["golf", "Golf"], ["stay", "Lodging"], ["food", "Food and drinks"], ["around", "Getting around"]];
const BLANK = { price: "", includes: ["golf", "stay"] as Kind[], extras: [] as string[], note: "", goodUntil: "", deposit: "", link: "", contact: "", fee: "" };
const num = (s: string) => parseInt(s.replace(/\D/g, "").slice(0, 6), 10) || null;

/** What a company sees from the link in Rickie's email. No account. */
export default function QuoteForm({ token }: { token: string }) {
  const [v, setV] = useState<View | null>(null);
  const [f, setF] = useState(BLANK);
  const [fail, setFail] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const url = `/api/quotes/${token}`;

  useEffect(() => {
    api<View>(url).then((r) => {
      setV(r);
      if (r.offer) setF({ price: usd(r.offer.price), includes: r.offer.includes, extras: r.offer.extras, note: r.offer.note, goodUntil: r.offer.goodUntil ?? "", deposit: r.offer.deposit ? usd(r.offer.deposit) : "", link: r.offer.link ?? "", fee: r.offer.fee != null ? String(r.offer.fee) : "", contact: r.offer.contact });
    }).catch((e) => setFail(message(e)));
  }, [url]);

  if (fail) return <Shell><h1>We can&apos;t open this request</h1><p className={css.lead}>{fail}</p></Shell>;
  if (!v) return <Shell><p className={css.mut} role="status">Loading the request</p></Shell>;
  const b = v.brief, set = (p: Partial<typeof BLANK>) => { setF((x) => ({ ...x, ...p })); setErr(""); };
  const flip = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
  const save = async (pass: boolean) => {
    setBusy(true); setErr("");
    try {
      setV(await api<View>(url, { method: "POST", body: pass ? { pass } : { ...f, price: num(f.price), deposit: num(f.deposit), fee: f.fee.trim() ? parseFloat(f.fee) : null } }));
      setEdit(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) { setErr(message(e)); }
    setBusy(false);
  };
  const form = v.state === "open" || edit;
  const say = async (text: string) => {
    setBusy(true); setErr("");
    try { setV(await api<View>(`${url}/message`, { method: "POST", body: { text } })); setBusy(false); return true; }
    catch (e) { setErr(message(e)); setBusy(false); return false; }
  };
  const book = async (op: BookedOp) => {
    setBusy(true);
    try { setV(await api<View>(`${url}/booked`, { method: "POST", body: op })); showToast("Saved. The group can see it now.", "success"); setBusy(false); return true; }
    catch (e) { showToast(message(e)); setBusy(false); return false; }
  };
  const ask = v.state !== "closed" && <div className={css.sayTo}>
    <h2 className={css.lb}>{v.state === "won" || v.talk.length ? "You and the captain" : "Need to ask them something?"}</h2>
    <p className={css.hint}>{v.state === "won" ? "They get an email each time you write. They'll answer here." : "The captain gets it right away and answers here. We'll email you when they do. Phone numbers and emails stay hidden until they pick a company."}</p>
    <Thread talk={v.talk} them="The captain" busy={busy} placeholder={v.state === "won" ? "Example: here's the link for the deposit" : "Example: are you open to playing in the afternoon?"} onSend={say} />
    {err && !form && <p className={css.err} role="alert">{err}</p>}
  </div>;

  return (
    <Shell>
      <div className={css.quote}>
        <div className={css.quoteHead}>
          <h1>{v.state === "won" ? "You got it" : v.state === "closed" ? "This one's closed" : v.state === "passed" && !edit ? "Thanks for letting us know" : v.state === "quoted" && !edit ? "Your quote is in" : `${b.golfers} golfers want a price`}</h1>
          <p className={css.lead}>{v.state === "won" ? `They picked ${v.company}. Message the captain to set up the deposit, then add what you book here. You can swap phone numbers and links now.`
            : v.state === "closed" ? "The group changed plans, so there's nothing to quote. We'll be back with the next one."
            : v.state === "passed" && !edit ? "We won't chase you on this one."
            : v.state === "quoted" && !edit ? `The captain can see it now, next to any others. We'll tell you if they pick ${v.company}.`
            : "They've already agreed on the place and the dates. The captain sees every offer side by side."}</p>
        </div>

        <dl className={css.brief}>
          <div><dt>Where</dt><dd>{b.where}<small>{b.area}</small></dd></div>
          <div><dt>When</dt><dd>{b.dates}<small>{b.nights} nights{b.lands ? `. Most of them fly overnight and land ${day(b.lands, { weekday: "long", month: "short", day: "numeric" })}` : ""}</small></dd></div>
          <div><dt>Who</dt><dd>{b.golfers} golfers<small>{b.rounds} rounds each</small></dd></div>
          <div className={css.span}><dt>Courses they picked</dt><dd>{b.courses.map((c) => <div key={c}>{c}</div>)}</dd></div>
          {b.wants.map((w) => <div key={w.label}><dt>{w.label}</dt><dd>{w.value}</dd></div>)}
          {b.note && <div className={css.span}><dt>From the captain</dt><dd>{b.note}</dd></div>}
        </dl>

        {v.booking && <CompanyBookings booking={v.booking} busy={busy} onAct={book} onRead={async (text) => (await api<{ found: Found }>(`${url}/booked`, { method: "POST", body: { op: "read", text } })).found} />}

        {(v.state === "won" || v.talk.length > 0) && ask}

        {(v.state === "quoted" || v.state === "passed") && !edit && <button type="button" className={css.ghost} style={{ marginTop: 22 }} onClick={() => setEdit(true)}>{v.state === "quoted" ? `Change your quote (${usd(v.offer!.price)} a golfer)` : "Changed your mind? Send a quote"}</button>}

        {form && <>
          <div className={css.q}><label className={css.lb} htmlFor="price">Price per golfer, in US dollars</label><input id="price" className={`${css.in} ${css.big}`} inputMode="numeric" placeholder="$1,450" value={f.price} onChange={(e) => { const n = num(e.target.value); set({ price: n ? usd(n) : "" }); }} /></div>
          <div className={css.q} role="group" aria-label="What does that cover?">
            <h2 className={css.lb}>What does that cover?</h2><p className={css.hint}>We add our own estimate for anything you leave out, so every offer is compared on the same total.</p>
            <div className={css.chips} data-four="true">{COVERS.map(([k, name]) => <button key={k} type="button" aria-pressed={f.includes.includes(k)} onClick={() => set({ includes: flip(f.includes, k) })}><CostIcon kind={k} />{name}</button>)}</div>
          </div>
          <div className={css.q} role="group" aria-label="Anything else included?">
            <h2 className={css.lb}>Anything else included?</h2>
            <div className={css.chips}>{v.extras.map((x) => <button key={x} type="button" aria-pressed={f.extras.includes(x)} onClick={() => set({ extras: flip(f.extras, x) })}>{x}</button>)}</div>
          </div>
          <div className={css.q}><label className={css.lb} htmlFor="note">Tell them about it</label><p className={css.hint}>Where they&apos;d stay, any course you&apos;d swap and why, what makes it worth it.</p><textarea id="note" className={css.in} rows={5} maxLength={900} value={f.note} onChange={(e) => set({ note: e.target.value })} /></div>
          <div className={`${css.q} ${css.pair}`}>
            <div><label htmlFor="until">Price good until</label><input id="until" type="date" className={css.in} value={f.goodUntil} onChange={(e) => set({ goodUntil: e.target.value })} /></div>
            <div><label htmlFor="deposit">Deposit per golfer</label><input id="deposit" className={css.in} inputMode="numeric" placeholder="$200" value={f.deposit} onChange={(e) => { const n = num(e.target.value); set({ deposit: n ? usd(n) : "" }); }} /></div>
            <div><label htmlFor="contact">Who should they ask for?</label><input id="contact" className={css.in} maxLength={120} placeholder="Name, and a phone or email" value={f.contact} onChange={(e) => set({ contact: e.target.value })} /></div>
            <div><label htmlFor="link">Link to the full offer</label><input id="link" type="url" className={css.in} placeholder="https://" value={f.link} onChange={(e) => set({ link: e.target.value })} /></div>
          </div>
          <div className={css.q}><label className={css.lb} htmlFor="fee">Your referral fee</label><p className={css.hint}>What you pay a travel advisor, as a percent of the booking. Only Tour It sees this, never the group. Please keep their price the same either way.</p><input id="fee" className={css.in} style={{ maxWidth: 140 }} inputMode="decimal" placeholder="10" maxLength={4} value={f.fee} onChange={(e) => set({ fee: e.target.value.replace(/[^\d.]/g, "") })} /></div>
          {err && <p className={css.err} role="alert" style={{ marginBottom: 14 }}>{err}</p>}
          <div className={css.duo}>
            <button type="button" className={css.btn} disabled={busy} onClick={() => save(false)}>{busy ? "Sending" : v.offer ? "Update our quote" : "Send our quote"}</button>
            <button type="button" className={css.ghost} disabled={busy} onClick={() => save(true)}>Not a fit, pass</button>
          </div>
        </>}
        {v.state !== "won" && !v.talk.length && ask}
      </div>
    </Shell>
  );
}
