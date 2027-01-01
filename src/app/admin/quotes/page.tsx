"use client";

// /admin/quotes: Rickie's desk. Every quote request waits here until an admin
// sends it. Same client-side gate as the other admin pages, and the API checks
// User.isAdmin on every call.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PassOn, Past, Paste, ReplyCheck, type DeskMessage } from "@/components/group-trip/ReplyDesk";
import { ConfirmSheet, Shell, api, copyText, message } from "@/components/group-trip/ui";
import { usd } from "@/lib/group-trip/format";
import type { Offer } from "@/lib/group-trip/types";
import { showToast } from "@/lib/toast";
import css from "@/components/group-trip/groupTrip.module.css";

type Partner = { id: string; name: string; kind: string; areas: string[]; email: string | null; phone: string | null; contactUrl: string | null; status: string; notes: string | null; sourceUrl: string | null; checkedAt: string | null };
type Quote = {
  id: string; messages: DeskMessage[]; tripId: string; status: string; closed: boolean; offer: Offer | null; sentAt: string | null; openedAt: string | null; createdAt: string;
  brief: { where: string; dates: string; golfers: number; rounds: number }; partner: { id: string; name: string; email: string | null; phone: string | null; contactUrl: string | null; notes: string | null }; mail: { subject: string; text: string };
};
type Data = { quotes: Quote[]; partners: Partner[]; live: boolean; text?: string; sent?: number; missed?: string[] };
const SAY: Record<string, string> = { DRAFT: "Ready to send", SENT: "Waiting on them", QUOTED: "Quoted", PASSED: "Passed", CHOSEN: "Won it", SKIPPED: "Skipped" };

export default function AdminQuotes() {
  const [d, setD] = useState<Data | null>(null);
  const [fail, setFail] = useState("");
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState<"requests" | "companies">("requests");
  const [emails, setEmails] = useState<Record<string, string>>({});

  const [ask, setAsk] = useState<{ id: string; where: string; names: string[] } | null>(null);

  const load = useCallback(() => api<Data>("/api/admin/quotes").then(setD).catch((e) => setFail(message(e))), []);
  useEffect(() => { load(); }, [load]);
  const act = async (id: string, action: string, extra: object = {}, done = "Saved.") => {
    setBusy(id);
    try {
      const r = await api<Data>("/api/admin/quotes", { method: "POST", body: { id, action, ...extra } });
      setD(r);
      if (action === "link" && r.text) showToast((await copyText(r.text)) ? "Copied the message with their link." : "Couldn't copy it.", "success");
      else if (action === "sendAll") showToast(r.missed?.length ? `Sent ${r.sent}. Didn't go: ${r.missed.join(", ")}. Try those again.` : `Sent to ${r.sent} ${r.sent === 1 ? "company" : "companies"}.`, r.missed?.length ? "error" : "success");
      else showToast(done, "success");
    } catch (e) { showToast(message(e)); }
    setBusy("");
  };

  if (fail) {
    const out = fail === "Unauthorized", wrong = fail === "Admin only";
    return (
      <Shell>
        <h1>Rickie&apos;s desk</h1>
        <p className={css.lead}>{out ? "This page is only for Tour It admins. Log in and you'll come right back here." : wrong ? "You're logged in, but not with an admin account. Log in with the one that runs Tour It." : fail}</p>
        {(out || wrong) && <Link className={css.btn} style={{ marginTop: 22 }} href="/login?next=/admin/quotes">Log in</Link>}
      </Shell>
    );
  }
  if (!d) return <Shell><p className={css.mut} role="status">Loading quotes</p></Shell>;
  // Trips waiting on Corey come first.
  const waiting = new Set(d.quotes.filter((q) => q.messages.some((m) => m.status === "NEW")).map((q) => q.tripId));
  const trips = [...new Set(d.quotes.map((q) => q.tripId))].sort((a, b) => Number(waiting.has(b)) - Number(waiting.has(a)));

  return (
    <Shell nav={<nav className={css.tabs} aria-label="Quotes">{(["requests", "companies"] as const).map((t) => <button key={t} type="button" aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}>{t === "requests" ? "Requests" : `Companies (${d.partners.length})`}</button>)}</nav>}>
      <h1>{tab === "requests" ? "Quote requests" : "Companies"}</h1>
      <p className={css.lead}>{tab === "requests" ? "Rickie writes these and reads what comes back. No company gets an email until you send it." : "Add an email so Rickie can write to them. Paused companies don't get asked."}</p>
      {!d.live && <p className={css.warn}>This is the test version. Every email from here comes to corey@touritgolf.com instead of the company.</p>}

      {tab === "requests" && !trips.length && <p className={css.mut} style={{ marginTop: 24 }}>No requests yet. They show up here when a captain locks in a trip and asks for quotes.</p>}
      {tab === "requests" && trips.map((id) => {
        const need = (q: Quote) => Number(q.messages.some((m) => m.status === "NEW"));
        const list = d.quotes.filter((q) => q.tripId === id).sort((x, y) => need(y) - need(x)), b = list[0].brief;
        const fresh = list.filter((q) => q.status === "DRAFT" && !q.closed), byMail = fresh.filter((q) => q.partner.email), byForm = fresh.filter((q) => !q.partner.email);
        return (
          <section key={id} className={css.adminTrip}>
            <h2>{b.where}</h2><p className={css.hint}>{b.golfers} golfers, {b.dates}, {b.rounds} rounds</p>
            {fresh.length > 0 && <div className={css.sendAll}>
              <p>{byMail.length > 0 ? <><b>{byMail.length} ready to email.</b> </> : ""}{byForm.length > 0 && `${new Intl.ListFormat("en-US").format(byForm.map((q) => q.partner.name))} ${byForm.length === 1 ? "only takes" : "only take"} requests on their own site. Open ${byForm.length === 1 ? "it" : "each one"} below to see how.`}</p>
              {byMail.length > 0 && <button type="button" className={css.btn} disabled={!!busy} onClick={() => setAsk({ id, where: b.where, names: byMail.map((q) => q.partner.name) })}>{busy === id ? "Sending" : byMail.length === 1 ? `Send to ${byMail[0].partner.name}` : `Send to all ${byMail.length}`}</button>}
            </div>}
            {list.map((q) => {
              const todo = q.messages.filter((m) => m.status === "NEW"), past = q.messages.filter((m) => m.status !== "NEW");
              return <details key={q.id} className={css.adminRow} open={todo.length > 0 || undefined}>
                <summary><b>{q.partner.name}</b><span>{q.offer ? `${usd(q.offer.price)} a golfer` : ""}</span><span>{todo.length > 0 ? <span data-todo>{todo.length} to check</span> : q.closed && q.status !== "CHOSEN" ? "Plans changed" : q.status === "SENT" && q.openedAt ? "Opened, no answer yet" : SAY[q.status]}</span></summary>
                {todo.map((m) => m.kind === "EMAIL"
                  ? <ReplyCheck key={m.id} m={m} company={q.partner.name} canQuote={!q.closed && q.status !== "CHOSEN"} busy={!!busy} onAct={(a, x, done) => act(m.id, a, x, done)} />
                  : <PassOn key={m.id} m={m} company={q.partner.name} email={q.partner.email} busy={!!busy} onAct={(a, x, done) => act(m.id, a, x, done)} />)}
                {past.length > 0 && <Past list={past} />}
                <p><b>To:</b> {q.partner.email ?? <>no email. Copy the message, then <a href={q.partner.contactUrl ?? undefined} target="_blank" rel="noreferrer">open their form</a>{q.partner.phone ? ` or call ${q.partner.phone}` : ""}.</>}</p>
                {q.partner.notes && (q.status === "DRAFT" || q.status === "SENT") && <p><b>Good to know:</b> {q.partner.notes}</p>}
                {q.status === "DRAFT" ? <><p><b>Subject:</b> {q.mail.subject}</p><pre>{q.mail.text}</pre></> : <details className={css.sent}><summary>What we sent them</summary><p><b>Subject:</b> {q.mail.subject}</p><pre>{q.mail.text}</pre></details>}
                {q.offer && <p><b>Their note:</b> {q.offer.note || "none"} <b>Contact:</b> {q.offer.contact} <b>Our fee:</b> {q.offer.fee != null ? `${q.offer.fee}%` : "not agreed yet"}</p>}
                <div className={css.duo} data-three="true">
                  {(q.status === "DRAFT" || q.status === "SENT") && !q.closed && <>
                    <button type="button" className={css.btn} disabled={!!busy || !q.partner.email} onClick={() => act(q.id, "send", {}, d.live ? `Sent to ${q.partner.name}.` : "Test email sent to you.")}>{q.status === "SENT" ? "Send again" : "Send it"}</button>
                    <button type="button" className={css.ghost} disabled={!!busy} onClick={() => act(q.id, "link")}>Copy for their form</button>
                  </>}
                  {q.status === "DRAFT" && <button type="button" className={css.ghost} disabled={!!busy} onClick={() => act(q.id, "skip", {}, "Skipped.")}>Skip them</button>}
                  {q.status === "CHOSEN" && <button type="button" className={css.btn} disabled={!!busy || !q.partner.email} onClick={() => act(q.id, "tellWinner", {}, d.live ? "They know." : "Test email sent to you.")}>Tell them they won</button>}
                </div>
                {q.status !== "DRAFT" && q.status !== "SKIPPED" && <Paste key={q.messages.length} company={q.partner.name} busy={busy === q.id} onPaste={(text) => act(q.id, "paste", { text }, "Rickie read it. Check it over.")} />}
              </details>;
            })}
          </section>
        );
      })}

      {tab === "companies" && d.partners.map((p) => (
        <details key={p.id} className={css.adminRow}>
          <summary><b>{p.name}</b><span>{p.areas.join(", ")}</span><span>{p.kind === "AFFILIATE" ? "Booking links" : p.status === "PAUSED" ? "Paused" : p.email ? "By email" : "On their site"}</span></summary>
          {p.notes && <p>{p.notes}</p>}
          <p>{p.phone && <>{p.phone}. </>}{p.contactUrl && <a href={p.contactUrl} target="_blank" rel="noreferrer">Ask for a quote</a>}{p.sourceUrl && <> <a href={p.sourceUrl} target="_blank" rel="noreferrer">Where we found this</a></>}{p.checkedAt && `, checked ${p.checkedAt}`}</p>
          {p.kind !== "AFFILIATE" && <div className={css.adminEdit}>
            <input className={css.in} type="email" aria-label={`${p.name} email`} placeholder="Email for quotes" value={emails[p.id] ?? p.email ?? ""} onChange={(e) => setEmails({ ...emails, [p.id]: e.target.value })} />
            <button type="button" className={css.btn} disabled={!!busy} onClick={() => act(p.id, "partner", { email: emails[p.id] ?? p.email ?? "", status: p.status })}>Save email</button>
            <button type="button" className={css.ghost} disabled={!!busy} onClick={() => act(p.id, "partner", { email: p.email ?? "", status: p.status === "PAUSED" ? "NEW" : "PAUSED" })}>{p.status === "PAUSED" ? "Turn back on" : "Pause"}</button>
          </div>}
        </details>
      ))}
      {ask && <ConfirmSheet title={`Email ${ask.names.length} ${ask.names.length === 1 ? "company" : "companies"} about ${ask.where}?`} text={`${d.live ? "This goes to" : `Test version, so ${ask.names.length === 1 ? "this comes" : "these all come"} to you instead of`} ${ask.names.join(", ")}.`} yes={ask.names.length === 1 ? "Send it" : "Send them"} onYes={() => { const { id } = ask; setAsk(null); act(id, "sendAll"); }} onClose={() => setAsk(null)} />}
    </Shell>
  );
}
