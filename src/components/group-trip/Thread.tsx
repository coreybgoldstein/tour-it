"use client";

import { useState } from "react";
import { day } from "@/lib/group-trip/format";
import type { Talk } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

/** One conversation. The captain and the company both see this, from their own side. */
export default function Thread({ talk, them, placeholder, busy, onSend }: { talk: Talk[]; them: string; placeholder: string; busy: boolean; onSend: ((t: string) => Promise<boolean>) | null }) {
  const [t, setT] = useState("");
  return (
    <div className={css.thread}>
      {talk.length > 0 && <ol>{talk.map((m) => <li key={m.id} data-mine={m.mine}><b>{m.mine ? "You" : them}<time dateTime={m.at}>{day(m.at.slice(0, 10), { month: "short", day: "numeric" })}</time></b><p>{m.text}</p></li>)}</ol>}
      {onSend && <form onSubmit={async (e) => { e.preventDefault(); if (t.trim() && await onSend(t.trim())) setT(""); }}>
        <textarea className={css.in} rows={2} maxLength={1500} aria-label={`Message ${them}`} placeholder={placeholder} value={t} onChange={(e) => setT(e.target.value)} />
        <button type="submit" className={css.btn} disabled={busy || !t.trim()}>Send</button>
      </form>}
    </div>
  );
}
