"use client";

// Scores, bets and who owes who. The same block sits on the captain's page and
// the group's page. No money moves through Tour It, this only keeps track.
import { useState } from "react";
import { ArrowRight, Check, Flag, HandCoins, Pencil, Plus, Receipt, Trash2, Trophy } from "lucide-react";
import { day } from "@/lib/group-trip/format";
import { balances, dollars, settle, standings, type Money, type PlayOp, type PlayView, type Round } from "@/lib/group-trip/play";
import { FormSheet } from "./ui";
import css from "./play.module.css";
import gt from "./groupTrip.module.css";

type Crew = { id: string; name: string; handicap: number | null; /** A name nobody has tapped yet. */ free: boolean };
type Props = { play: PlayView; crew: Crew[]; me: string | null; captain: boolean; busy: boolean; start: string; /** The picked company's deposit, ready to add. */ deposit?: { title: string; amount: number } | null; onPlay: (op: PlayOp, as: string | null) => Promise<boolean> };
type Draft = { kind: "GAME" | "SPENT" | "DUE"; title: string; amount: string; from: string[]; to: string[]; due: string };
const num = (s: string) => parseInt(s.replace(/\D/g, "").slice(0, 5), 10) || 0;
const list = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);
const long = (iso: string) => day(iso, { weekday: "short", month: "short", day: "numeric" });
const ask = { GAME: "Add a bet", SPENT: "Who paid for it?", DUE: "Add a payment due" };

export function Play({ play, crew, me, captain, busy, start, deposit, onPlay }: Props) {
  const [card, setCard] = useState<{ round: Round; scores: Record<string, string> } | null>(null);
  const [f, setF] = useState<Draft | null>(null);
  const [as, setAs] = useState("");
  const ids = crew.map((g) => g.id), name = (id: string) => crew.find((g) => g.id === id)?.name ?? "Someone who left";
  const board = standings(play.rounds, play.scores, crew), owes = settle(balances(play.money, ids)), due = play.money.filter((m) => m.kind === "DUE"), rest = play.money.filter((m) => m.kind !== "DUE");
  const on = play.over || play.scores.length > 0 || new Date().toLocaleDateString("en-CA") >= start;
  const known = me ?? (as || null);
  const go = (op: PlayOp) => onPlay(op, known);
  const open = (kind: Draft["kind"], p: Partial<Draft> = {}) => setF({ kind, title: "", amount: "", from: kind === "GAME" ? [] : ids, to: kind === "SPENT" && me ? [me] : [], due: "", ...p });
  const flip = (xs: string[], x: string) => (xs.includes(x) ? xs.filter((y) => y !== x) : [...xs, x]);
  const who = !me && <label>Which one are you?<select className={gt.in} value={as} onChange={(e) => setAs(e.target.value)}><option value="">Pick your name</option>{crew.filter((g) => g.free).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>;
  const say = (m: Money) => m.kind === "GAME" ? `${list(m.to.map(name))} won $${m.amount.toLocaleString("en-US")} off ${list(m.from.map(name))}` : m.kind === "PAID" ? `${name(m.from[0])} paid ${name(m.to[0])} $${m.amount.toLocaleString("en-US")}` : `${name(m.to[0])} paid $${m.amount.toLocaleString("en-US")} for ${m.from.length === ids.length ? "everyone" : list(m.from.map(name))}`;
  const pick = (label: string, key: "from" | "to", one = false) => (
    <div className={css.pick} role="group" aria-label={label}><b>{label}</b><div>{crew.map((g) => <button key={g.id} type="button" aria-pressed={f!.to.includes(g.id) && key === "to" || f!.from.includes(g.id) && key === "from"} onClick={() => setF({ ...f!, ...(f!.kind === "GAME" ? { from: key === "from" ? flip(f!.from, g.id) : f!.from.filter((x) => x !== g.id), to: key === "to" ? flip(f!.to, g.id) : f!.to.filter((x) => x !== g.id) } : { [key]: one ? [g.id] : flip(f![key], g.id) }) })}>{g.name}</button>)}</div></div>
  );
  const save = async () => { if (f && await go({ op: "money", kind: f.kind, title: f.title.trim(), amount: num(f.amount), from: f.from, to: f.to, due: f.due || null })) setF(null); };
  const saveCard = async () => {
    for (const g of crew) {
      const had = play.scores.find((s) => s.golferId === g.id && s.round === card!.round.key)?.gross ?? null, now = num(card!.scores[g.id] ?? "") || null;
      if (had !== now && !(await go({ op: "score", round: card!.round.key, golferId: g.id, gross: now }))) return;
    }
    setCard(null);
  };
  const ready = f && f.title.trim() && num(f.amount) && f.from.length && (f.kind === "DUE" || f.to.length) && known;

  return (
    <>
      <section className={css.box} aria-labelledby="money">
        <h2 id="money">Who owes what</h2>
        <p className={gt.lead}>{play.money.length ? "Pay each other however you like, then mark it here." : "Keep track of deposits, dinners and bets. No money goes through Tour It."}</p>
        {due.map((m) => { const left = m.from.filter((x) => !m.paid.includes(x)); return (
          <div key={m.id} className={css.due}>
            <div><h3>{m.title}</h3><b>${m.amount.toLocaleString("en-US")} each</b>{m.mine && <button type="button" className={css.bin} aria-label={`Take off ${m.title}`} disabled={busy} onClick={() => go({ op: "remove", id: m.id })}><Trash2 size={18} aria-hidden="true" /></button>}</div>
            <p>{left.length ? `${m.due ? `Due ${long(m.due)}. ` : ""}Waiting on ${list(left.map(name))}.` : "Everyone's paid."}</p>
            <div className={css.ticks}>{m.from.map((x) => { const yes = m.paid.includes(x), can = captain || x === me; return <button key={x} type="button" aria-pressed={yes} disabled={busy || !can} aria-label={`${name(x)}, ${yes ? "paid" : "not paid"}`} onClick={() => go({ op: "paid", id: m.id, golferId: x, paid: !yes })}><i>{yes && <Check size={16} strokeWidth={3.4} aria-hidden="true" />}</i>{name(x)}</button>; })}</div>
          </div>
        ); })}
        {owes.length > 0 && <ul className={css.owes}>{owes.map((x) => (
          <li key={x.from + x.to}><span><b>{name(x.from)}</b><ArrowRight size={18} aria-label="pays" /><b>{name(x.to)}</b></span><strong>{dollars(x.cents)}</strong>
            {(captain || me === x.from || me === x.to) && <button type="button" className={gt.ghost} disabled={busy} onClick={() => go({ op: "money", kind: "PAID", title: "Squared up", amount: Math.max(1, Math.round(x.cents / 100)), from: [x.from], to: [x.to] })}>Paid</button>}</li>
        ))}</ul>}
        {rest.length > 0 && !owes.length && <p className={css.even}><Check size={20} strokeWidth={3} aria-hidden="true" />Everyone&apos;s even.</p>}
        <div className={css.adds}>
          {captain && deposit && !due.length && <button type="button" className={gt.btn} disabled={busy} onClick={() => open("DUE", { title: deposit.title, amount: String(deposit.amount) })}><HandCoins size={19} aria-hidden="true" />Add the ${deposit.amount.toLocaleString("en-US")} deposit</button>}
          <button type="button" className={gt.ghost} disabled={busy} onClick={() => open("SPENT")}><Receipt size={19} aria-hidden="true" />Split a cost</button>
          <button type="button" className={gt.ghost} disabled={busy} onClick={() => open("GAME")}><Trophy size={19} aria-hidden="true" />Add a bet</button>
          {captain && <button type="button" className={gt.ghost} disabled={busy} onClick={() => open("DUE")}><Plus size={19} aria-hidden="true" />Payment due</button>}
        </div>
        {rest.length > 0 && <details className={gt.more}><summary>Everything added so far</summary><ul className={css.log}>{[...rest].reverse().map((m) => <li key={m.id}><span><b>{m.title}</b>{say(m)}</span>{m.mine && <button type="button" className={css.bin} aria-label={`Take off ${m.title}`} disabled={busy} onClick={() => go({ op: "remove", id: m.id })}><Trash2 size={18} aria-hidden="true" /></button>}</li>)}</ul></details>}
      </section>

      <section className={css.box} aria-labelledby="scores">
        <h2 id="scores">{play.over ? "Final standings" : "Standings"}</h2>
        {!on ? <p className={gt.lead}>Scores go here once the trip starts on {long(start)}.</p> : <>
          <p className={gt.lead}>{play.scores.length ? "Lowest net total leads. We take your whole handicap off each round." : "Add everyone's total after each round and we'll keep the standings."}</p>
          {play.scores.length > 0 && <ol className={css.board}>{board.filter((g) => g.played).map((g, i) => <li key={g.id} data-first={i === 0}><i>{i + 1}</i><span><b>{g.name}</b><small>{g.played} {g.played === 1 ? "round" : "rounds"}, {g.gross} gross{g.handicap == null ? ", no handicap yet" : ""}</small></span><strong>{g.net}</strong></li>)}</ol>}
          <ul className={css.rounds}>{play.rounds.map((r) => {
            const got = play.scores.filter((s) => s.round === r.key), low = got.map((s) => ({ ...s, net: s.gross - Math.round(crew.find((g) => g.id === s.golferId)?.handicap ?? 0) })).sort((a, b) => a.net - b.net)[0];
            return <li key={r.key}><Flag size={20} aria-hidden="true" /><span><b>{r.name}</b><small>{[r.day && long(r.day), low && `${name(low.golferId)} low with ${low.net} net`].filter(Boolean).join(", ")}</small></span>
              <button type="button" className={gt.ghost} disabled={busy} aria-label={`${got.length ? "Change" : "Add"} scores for ${r.name}`} onClick={() => setCard({ round: r, scores: Object.fromEntries(got.map((s) => [s.golferId, String(s.gross)])) })}>{got.length ? <Pencil size={17} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}{got.length ? "Change" : "Scores"}</button></li>;
          })}</ul>
        </>}
      </section>

      {card && <FormSheet title={card.round.name} onClose={() => setCard(null)} onSubmit={saveCard}>
        {who}
        <div className={css.card}>{crew.map((g) => <label key={g.id}><span>{g.name}</span><input className={gt.in} inputMode="numeric" maxLength={3} placeholder="Total" value={card.scores[g.id] ?? ""} onChange={(e) => setCard({ ...card, scores: { ...card.scores, [g.id]: e.target.value.replace(/\D/g, "") } })} /></label>)}</div>
        <button type="submit" className={gt.btn} disabled={busy || !known}>{busy ? "Saving" : "Save scores"}</button>
        <button type="button" className={gt.ghost} onClick={() => setCard(null)}>Never mind</button>
      </FormSheet>}

      {f && <FormSheet title={ask[f.kind]} onClose={() => setF(null)} onSubmit={save}>
        {who}
        <label>What for?<input className={gt.in} maxLength={60} placeholder={f.kind === "GAME" ? "Skins at Portmarnock" : f.kind === "SPENT" ? "Dinner in Howth" : "Deposit"} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <label>{f.kind === "GAME" ? "What each loser pays" : f.kind === "SPENT" ? "Total" : "Each golfer owes"}<input className={gt.in} inputMode="numeric" placeholder="$100" value={f.amount ? `$${num(f.amount).toLocaleString("en-US")}` : ""} onChange={(e) => setF({ ...f, amount: String(num(e.target.value) || "") })} /></label>
        {f.kind === "GAME" && <>{pick("Who won?", "to")}{pick("Who lost?", "from")}</>}
        {f.kind === "SPENT" && <>{pick("Who paid?", "to", true)}{pick("Who's in on it?", "from")}</>}
        {f.kind === "DUE" && <><label>Due by<input type="date" className={gt.in} value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></label>{pick("Who owes it?", "from")}</>}
        <button type="submit" className={gt.btn} disabled={busy || !ready}>{busy ? "Saving" : "Save"}</button>
        <button type="button" className={gt.ghost} onClick={() => setF(null)}>Never mind</button>
      </FormSheet>}
    </>
  );
}

/** Top of the page once they're home. */
export function WrapUp({ play, crew, children }: { play: PlayView; crew: Crew[]; children?: React.ReactNode }) {
  if (!play.over) return null;
  const top = standings(play.rounds, play.scores, crew).filter((g) => g.played), open = settle(balances(play.money, crew.map((g) => g.id))).length;
  return (
    <div className={css.wrap}>
      <Trophy size={40} aria-hidden="true" />
      <div><h2>{top[0] ? `${top[0].name} won the trip` : "That's a wrap"}</h2><p>{[top[0] && `${top[0].net} net over ${top[0].played} ${top[0].played === 1 ? "round" : "rounds"}.`, open ? `${open} ${open === 1 ? "payment" : "payments"} left to square up.` : play.money.length ? "Everyone's even." : "", !top[0] && "Add your scores below to settle who won."].filter(Boolean).join(" ")}</p></div>
      {children}
    </div>
  );
}
