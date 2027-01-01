"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";
import { about, day, usd } from "@/lib/group-trip/format";
import type { CaptainTrip, CostLine, QuoteView } from "@/lib/group-trip/types";
import { allFood } from "@/lib/group-trip/survey";
import { foodNeeds } from "@/lib/group-trip/questions";
import Thread from "./Thread";
import { COST_NAME } from "./Trips";
import css from "./groupTrip.module.css";

const people = (n: number) => (n === 1 ? "1 company" : `${n} companies`);

/** After a trip is locked in: ask for quotes, then compare what comes back. */
export default function Quotes({ trip, ballpark, busy, onAsk, onChoose, onSay }: {
  trip: CaptainTrip; ballpark: number; busy: boolean; onAsk: (b: { email: string; note: string; food: string; agree: boolean }) => void; onChoose: (q: QuoteView) => void; onSay: (id: string, text: string) => Promise<boolean>;
}) {
  const [email, setEmail] = useState(trip.email ?? "");
  const [note, setNote] = useState("");
  const [food, setFood] = useState(() => allFood(foodNeeds(trip.answers), trip.survey?.food ?? []));
  const [agree, setAgree] = useState(false);
  const q = trip.quotes;

  if (!q) return (
    <section className={css.quotes}>
      <h2>Want us to find the best price?</h2>
      <p className={css.lead}>We&apos;ll ask golf travel companies that cover this area to quote your exact trip, then line up every offer next to our ballpark. It&apos;s free, and you don&apos;t have to take any of them. If you book with one, they may pay Tour It a referral fee. We ask them to keep your price the same either way.</p>
      <div className={css.askBox}>
        <div><label htmlFor="qemail">Your email</label><input id="qemail" type="email" autoComplete="email" className={css.in} placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} /><small>So we can tell you when a price comes in.</small></div>
        <div><label htmlFor="qnote">Anything they should know?</label><input id="qnote" type="text" className={css.in} maxLength={600} placeholder="Example: two of us land late Thursday" value={note} onChange={(e) => setNote(e.target.value)} /><small>Companies will see this.</small></div>
        <div><label htmlFor="qfood">Food allergies or diets</label><textarea id="qfood" rows={2} className={css.in} maxLength={1500} placeholder="Example: one dairy allergy" value={food} onChange={(e) => setFood(e.target.value)} /><small>Companies will see this, so they can sort out meals and dinners. Skip the names.</small></div>
        <label className={css.agree}><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span>Share our group size, dates, courses, trip preferences and any food allergies or diets above with golf travel companies. They won&apos;t get names, budgets or my email. Any questions come to me through Tour It.</span></label>
        <button type="button" className={css.hero} data-ready={!!email && agree} disabled={busy || !email || !agree} onClick={() => onAsk({ email, note, food, agree })}><Send size={22} strokeWidth={2.5} aria-hidden="true" />{busy ? "Asking" : "Get us quotes"}</button>
      </div>
    </section>
  );

  const offers = q.list.filter((x) => x.offer && (x.status === "QUOTED" || x.status === "CHOSEN")), won = q.list.find((x) => x.status === "CHOSEN");
  const out = q.list.filter((x) => x.status === "ASKING" || x.status === "SENT").length;
  // Once one is picked, the others drop away.
  const chats = won ? [won] : q.list.filter((x) => x.status !== "ASKING" && (x.status !== "PASSED" || x.talk.length > 0));
  return (
    <section className={css.quotes}>
      <h2>{won ? `You're going with ${won.company}` : offers.length ? `${offers.length} ${offers.length === 1 ? "quote" : "quotes"} so far` : "Your quotes are on the way"}</h2>
      <p className={css.lead}>{won ? "We're letting them know. Sort out the deposit and tee times with them right here. You'll pay them directly, not us."
        : !q.list.length ? `We don't have a company for this area lined up yet. We're on it, and we'll email ${q.email}.`
        : offers.length ? `Our ballpark was ${about(ballpark)} a person. Every total below covers the same things, using our estimate for anything an offer leaves out.${out ? ` ${people(out)} still to answer.` : ""}`
        : `${people(q.list.length)} on the list. We'll email ${q.email} when a price comes in.`}</p>
      {offers.length > 0 && <div className={css.offers}>
        {offers.map((x, i) => {
          const o = x.offer!, diff = ballpark - (x.allIn ?? 0);
          return (
            <article key={x.id} className={css.offer} data-on={x.status === "CHOSEN"}>
              <h3>{x.company}</h3>
              <p className={css.offerTag}>{x.status === "CHOSEN" ? "Your pick, " : i === 0 && offers.length > 1 ? "Lowest total, " : ""}{Math.abs(diff) < 25 ? "right at our ballpark" : diff > 0 ? `${about(diff)} under our ballpark` : `${about(-diff)} over our ballpark`}</p>
              <p className={css.offerPrice}><b>{about(x.allIn ?? 0)}</b> a person, all in</p>
              <ul className={css.offerLines}>
                <li><span>Their price<small>{o.includes.map((k) => COST_NAME[k]).join(", ")}</small></span><b>{usd(o.price)}</b></li>
                <li><span>Our estimate for the rest<small>{x.missing.map((k: CostLine["kind"] | "there") => COST_NAME[k]).join(", ")}</small></span><b>{about((x.allIn ?? 0) - o.price)}</b></li>
              </ul>
              <div className={css.offerNote}>
                {o.extras.length > 0 && <p><b>Also included:</b> {o.extras.join(", ")}</p>}
                {o.note && <p>{o.note}</p>}
                <p className={css.fine}>{o.deposit ? `${usd(o.deposit)} deposit each. ` : ""}{o.goodUntil ? `Good until ${day(o.goodUntil, { month: "long", day: "numeric" })}.` : ""}{x.status === "CHOSEN" ? ` Ask for ${o.contact}.` : ""}</p>
              </div>
              <div className={css.duo}>
                {x.status === "CHOSEN" ? <span className={css.chosen}><Check size={20} strokeWidth={3} aria-hidden="true" />Picked</span> : <button type="button" className={css.btn} disabled={busy || !!won} onClick={() => onChoose(x)}>Go with this one</button>}
                {o.link ? <a className={css.ghost} href={o.link} target="_blank" rel="noreferrer nofollow">See the offer</a> : <span className={css.ghost} data-empty="true">No link</span>}
              </div>
            </article>
          );
        })}
      </div>}
      {chats.length > 0 && <div className={css.talks}>
        <h3>{won ? `You and ${won.company}` : "Questions back and forth"}</h3>
        <p className={css.hint}>{won ? "It's fine to swap phone numbers and links here now. We're on this thread too, so tell us if something's off." : "Ask them anything. We keep your email and phone number out of it until you pick one."}</p>
        {chats.map((x) => {
          const last = x.talk.at(-1), fresh = !!last && !last.mine;
          return <details key={x.id} className={css.talkBox} data-new={fresh} open={fresh || x.status === "CHOSEN" || undefined}>
            <summary><b>{x.company}</b><span>{fresh ? "Waiting on you" : last ? "Waiting on them" : "Ask a question"}</span></summary>
            <Thread talk={x.talk} them={x.company} busy={busy} placeholder={x.status === "CHOSEN" ? "Example: how do we pay the deposit?" : "Example: could we swap one course?"} onSend={(t) => onSay(x.id, t)} />
          </details>;
        })}
      </div>}
    </section>
  );
}
