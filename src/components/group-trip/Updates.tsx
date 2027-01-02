"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquareText, Send, Share2 } from "lucide-react";
import { day } from "@/lib/group-trip/format";
import type { CaptainGolfer, Reach, TripUpdate } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

export type ReachDraft = { by: "text" | "email"; to: string; agree: boolean };
export const newReach = (canText: boolean): ReachDraft => ({ by: canText ? "text" : "email", to: "", agree: false });
const pretty = (s: string) => {
  const d = s.replace(/\D/g, "").replace(/^1/, "").slice(0, 10);
  return d.length < 4 ? d : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

/** Phone first, email if they'd rather. Nobody can sign someone else up. */
export function ReachForm({ id, reach, canText, draft, busy, note, textOnly, onDraft, onSave }: {
  id: string; reach: Reach | null; canText: boolean; draft: ReachDraft; busy: boolean; note: string; /** We already have their email. */ textOnly?: boolean;
  onDraft: (d: ReachDraft) => void; onSave: (b: ReachDraft | { by: "off" }) => Promise<boolean>;
}) {
  const [edit, setEdit] = useState(false);
  const text = draft.by === "text";
  if (reach && !edit) return (
    <div className={css.reachOn}>
      <p><MessageSquareText size={22} aria-hidden="true" /><span>You&apos;re getting {reach.by === "text" ? "texts at the number ending in" : "emails at"} <b>{reach.to}</b></span></p>
      <div className={css.row}><button type="button" className={css.link} onClick={() => setEdit(true)}>Change</button><button type="button" className={css.link} disabled={busy} onClick={() => onSave({ by: "off" })}>Turn off</button></div>
    </div>
  );
  return (
    <form className={css.reachForm} onSubmit={async (e) => { e.preventDefault(); if (await onSave(draft)) { setEdit(false); onDraft(newReach(canText)); } }}>
      <p className={css.hint}>{note}</p>
      <label htmlFor={id}>{text ? "Your cell number" : "Your email"}</label>
      <div className={css.reachIn}>
        {text
          ? <input key="tel" id={id} className={css.in} type="tel" inputMode="tel" autoComplete="tel" placeholder="(212) 555-0144" value={draft.to} onChange={(e) => onDraft({ ...draft, to: e.target.value.trim().startsWith("+") && !e.target.value.trim().startsWith("+1") ? e.target.value.slice(0, 20) : e.target.value.length < draft.to.length ? e.target.value : pretty(e.target.value) })} />
          : <input key="email" id={id} className={css.in} type="email" autoComplete="email" placeholder="you@email.com" value={draft.to} onChange={(e) => onDraft({ ...draft, to: e.target.value })} />}
      </div>
      <label className={css.agree}><input type="checkbox" checked={draft.agree} onChange={(e) => onDraft({ ...draft, agree: e.target.checked })} /><span>{text
        ? <>Yes, Tour It can text me about this trip. How many depends on the trip. Message and data rates may apply. Reply STOP to end or HELP for help. <Link href="/privacy" target="_blank">Privacy</Link> and <Link href="/terms" target="_blank">terms</Link>.</>
        : <>Yes, Tour It can email me about this trip. I can turn it off here any time. <Link href="/privacy" target="_blank">Privacy</Link>.</>}</span></label>
      <button type="submit" className={css.btn} disabled={busy || !draft.to.trim() || !draft.agree}>{text ? "Text me updates" : "Email me updates"}</button>
      <div className={css.row}>
        {canText && !textOnly && <button type="button" className={css.link} onClick={() => onDraft(newReach(false).by === draft.by ? newReach(true) : newReach(false))}>{text ? "I'd rather get emails" : "I'd rather get texts"}</button>}
        {edit && <button type="button" className={css.link} onClick={() => { setEdit(false); onDraft(newReach(canText)); }}>Never mind</button>}
      </div>
    </form>
  );
}

/** What the captain has told the group, newest first. */
export function UpdateList({ list, from, counts }: { list: TripUpdate[]; from: string; counts?: boolean }) {
  if (!list.length) return null;
  return <ol className={css.news}>{list.map((u) => <li key={u.id}><b>{from}<time dateTime={u.at}>{day(u.at.slice(0, 10), { month: "short", day: "numeric" })}</time></b><p>{u.text}</p>{counts && <small>{u.sent ? `Sent to ${u.sent} ${u.sent === 1 ? "person" : "people"}` : "On the trip page only"}</small>}</li>)}</ol>;
}

const names = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

/** The captain's box: text everyone who signed up, or drop it in the group chat they already have. */
export function TellGroup({ golfers, updates, busy, onTell, onShare }: { golfers: CaptainGolfer[]; updates: TripUpdate[]; busy: boolean; onTell: (t: string) => Promise<boolean>; onShare: (t: string) => void }) {
  const [t, setT] = useState("");
  const others = golfers.filter((g) => !g.isCaptain), on = others.filter((g) => g.reach), off = others.filter((g) => !g.reach).map((g) => g.name);
  if (!others.length) return null;
  return (
    <section className={css.tell} aria-labelledby="tell">
      <h2 id="tell">Keep the group posted</h2>
      <p className={css.lead}>{!on.length ? "Nobody has signed up for texts yet. They can when they open the group link. Until then, drop updates in your group chat." : off.length ? `${names(on.map((g) => g.name))} will get this. ${names(off)} ${off.length === 1 ? "hasn't" : "haven't"} signed up, so share it in the group chat too.` : "Everyone's signed up, so this reaches the whole group."}</p>
      <textarea className={css.in} rows={3} maxLength={280} aria-label="Your update" placeholder="Example: tee time moved to 8:40, meet in the lobby at 7:45" value={t} onChange={(e) => setT(e.target.value)} />
      <div className={css.tellGo}>
        <small>{t.length > 200 ? `${280 - t.length} characters left` : "We add the trip link for you."}</small>
        <button type="button" className={on.length ? css.ghost : css.btn} disabled={!t.trim()} onClick={() => onShare(t.trim())}><Share2 size={18} strokeWidth={2.4} aria-hidden="true" />Share to group chat</button>
        <button type="button" className={on.length ? css.btn : css.ghost} disabled={busy || !t.trim()} onClick={async () => { if (await onTell(t.trim())) setT(""); }}><Send size={18} strokeWidth={2.4} aria-hidden="true" />{on.length ? `Send to ${on.length}` : "Put it on the trip page"}</button>
      </div>
      <UpdateList list={updates} from="You" counts />
    </section>
  );
}
