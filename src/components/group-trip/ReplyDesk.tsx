"use client";

import { useState } from "react";
import { day, usd } from "@/lib/group-trip/format";
import type { CostLine, ReplyRead } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

export type DeskMessage = { id: string; kind: "COMPANY" | "CAPTAIN" | "EMAIL"; text: string; status: "NEW" | "DONE" | "DROPPED"; read: ReplyRead | null; createdAt: string };
type Act = (action: string, extra: object, done: string) => void;
const COVERS: [CostLine["kind"], string][] = [["golf", "Golf"], ["stay", "Lodging"], ["food", "Food and drinks"], ["around", "Getting around"]];
const EXTRAS = ["Taxes and fees", "Carts", "Airport transfers", "Breakfast", "One free golfer", "Replays"];
const num = (s: string) => parseInt(s.replace(/\D/g, "").slice(0, 6), 10) || null;
const flip = <T,>(xs: T[], x: T) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
/** Their words, not our own email quoted underneath. */
const newPart = (s: string) => s.split(/\n\s*(?:On .{5,120} wrote:|-{3,}|_{5,}|From: )/)[0];
type Use = "quote" | "question" | "pass";

/** A company's email on one side, what Rickie got from it on the other. Corey fixes it and says yes. */
export function ReplyCheck({ m, company, canQuote, busy, onAct }: { m: DeskMessage; company: string; canQuote: boolean; busy: boolean; onAct: Act }) {
  const r = m.read, guess: Use = r?.kind === "question" || !canQuote ? "question" : r?.kind === "pass" ? "pass" : "quote";
  const [use, setUse] = useState<Use>(guess);
  const [f, setF] = useState({ price: r?.price ? usd(r.price) : "", includes: r?.includes ?? [], extras: r?.extras ?? [], note: r?.note ?? "", goodUntil: r?.goodUntil ?? "", deposit: r?.deposit ? usd(r.deposit) : "", contact: r?.contact ?? "", link: "", fee: "" });
  const [q, setQ] = useState(r?.question ?? "");
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p })), id = (s: string) => `${s}-${m.id}`;
  return (
    <div className={css.reply}>
      <h3>{company} wrote back</h3>
      <div className={css.replyGrid}>
        <div><h4>What they wrote</h4><pre>{m.text}</pre></div>
        <div>
          <h4>What Rickie read</h4>
          {/commission|referral|finder/i.test(newPart(m.text)) && <ul className={css.replyCheck}><li>They mention our fee. Put it in the fee box and keep it out of the note for the group.</li></ul>}
          {!!r?.check.length && <ul className={css.replyCheck}>{r.check.map((c) => <li key={c}>{c}</li>)}</ul>}
          <div className={css.chips} role="group" aria-label="What is this?">{([["quote", "A quote"], ["question", "A message"], ["pass", "A no thanks"]] as const).map(([k, name]) => (canQuote || k === "question") && <button key={k} type="button" aria-pressed={use === k} onClick={() => setUse(k)}>{name}</button>)}</div>
          {use === "quote" && <>
            <label htmlFor={id("p")}>Price per golfer, in US dollars{r?.said ? ` (they wrote ${r.said})` : ""}</label>
            <input id={id("p")} className={css.in} inputMode="numeric" value={f.price} onChange={(e) => { const n = num(e.target.value); set({ price: n ? usd(n) : "" }); }} />
            <h4>What it covers</h4><div className={css.chips}>{COVERS.map(([k, name]) => <button key={k} type="button" aria-pressed={f.includes.includes(k)} onClick={() => set({ includes: flip(f.includes, k) })}>{name}</button>)}</div>
            <h4>Also included</h4><div className={css.chips}>{EXTRAS.map((x) => <button key={x} type="button" aria-pressed={f.extras.includes(x)} onClick={() => set({ extras: flip(f.extras, x) })}>{x}</button>)}</div>
            <label htmlFor={id("n")}>Note for the group</label><textarea id={id("n")} className={css.in} rows={4} maxLength={900} value={f.note} onChange={(e) => set({ note: e.target.value })} />
            <div className={css.replyPair}>
              <div><label htmlFor={id("d")}>Deposit per golfer</label><input id={id("d")} className={css.in} inputMode="numeric" value={f.deposit} onChange={(e) => { const n = num(e.target.value); set({ deposit: n ? usd(n) : "" }); }} /></div>
              <div><label htmlFor={id("g")}>Good until</label><input id={id("g")} type="date" className={css.in} value={f.goodUntil} onChange={(e) => set({ goodUntil: e.target.value })} /></div>
            </div>
            <label htmlFor={id("c")}>Who to ask for</label><input id={id("c")} className={css.in} maxLength={120} value={f.contact} onChange={(e) => set({ contact: e.target.value })} />
            <label htmlFor={id("f")}>Our referral fee, percent. Only you see this</label><input id={id("f")} className={css.in} inputMode="decimal" maxLength={4} value={f.fee} onChange={(e) => set({ fee: e.target.value.replace(/[^\d.]/g, "") })} />
          </>}
          {use === "question" && <><label htmlFor={id("q")}>What the captain will see</label><textarea id={id("q")} className={css.in} rows={4} maxLength={1500} value={q} onChange={(e) => setQ(e.target.value)} /></>}
          {use === "pass" && <p>This marks {company} as passed. The captain just won&apos;t see an offer from them.</p>}
          <div className={css.duo}>
            {use === "quote" ? <button type="button" className={css.btn} disabled={busy || !f.price || !f.includes.length || !f.contact} onClick={() => onAct("useQuote", { offer: { ...f, price: num(f.price), deposit: num(f.deposit), fee: f.fee ? parseFloat(f.fee) : null } }, "It's on their trip page now.")}>Show the captain</button>
              : use === "question" ? <button type="button" className={css.btn} disabled={busy || !q.trim()} onClick={() => onAct("useQuestion", { text: q }, "Passed to the captain.")}>Send to the captain</button>
              : <button type="button" className={css.btn} disabled={busy} onClick={() => onAct("usePass", {}, "Marked as passed.")}>Mark as passed</button>}
            <button type="button" className={css.ghost} disabled={busy} onClick={() => onAct("drop", {}, "Ignored.")}>Ignore it</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Something the captain asked. The email to the company waits here. */
export function PassOn({ m, company, email, busy, onAct }: { m: DeskMessage; company: string; email: string | null; busy: boolean; onAct: Act }) {
  return (
    <div className={css.reply}>
      <h3>The captain wrote to {company}</h3>
      <pre>{m.text}</pre>
      <p>It&apos;s already on their page. This emails them so they know to look.{email ? "" : " Add an email for them first."}</p>
      <div className={css.duo}>
        <button type="button" className={css.btn} disabled={busy || !email} onClick={() => onAct("relay", {}, "Sent.")}>Email it to them</button>
        <button type="button" className={css.ghost} disabled={busy} onClick={() => onAct("drop", {}, "Okay, no email.")}>Don&apos;t email it</button>
      </div>
    </div>
  );
}

/** For a reply that landed in Corey's own inbox. */
export function Paste({ company, busy, onPaste }: { company: string; busy: boolean; onPaste: (t: string) => void }) {
  const [t, setT] = useState("");
  return (
    <div className={css.reply} data-quiet="true">
      <label htmlFor={`paste-${company}`}>Did {company} email you back? Paste it here and Rickie will read it.</label>
      <textarea id={`paste-${company}`} className={css.in} rows={3} value={t} onChange={(e) => setT(e.target.value)} />
      <button type="button" className={css.ghost} disabled={busy || t.trim().length < 2} onClick={() => onPaste(t)}>{busy ? "Rickie's reading" : "Read it"}</button>
    </div>
  );
}

const WHO = { COMPANY: "They said", CAPTAIN: "The captain said", EMAIL: "They emailed" } as const;
export function Past({ list }: { list: DeskMessage[] }) {
  return <ul className={css.past}>{list.map((m) => <li key={m.id}><b>{WHO[m.kind]}, {day(m.createdAt.slice(0, 10), { month: "short", day: "numeric" })}{m.status === "DROPPED" ? m.kind === "EMAIL" ? " (ignored)" : " (not emailed)" : ""}</b> {m.text.length > 220 ? `${m.text.slice(0, 220)}...` : m.text}</li>)}</ul>;
}
