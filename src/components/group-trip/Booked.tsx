"use client";

import { useState } from "react";
import { AlertTriangle, BedDouble, Car, ClipboardPaste, Copy, Flag, Forward, MailOpen, MapPin, Megaphone, Pencil, Phone, Plane, Plus, X } from "lucide-react";
import { clock, clocks, mapLink } from "@/lib/group-trip/booked";
import { addDays, day } from "@/lib/group-trip/format";
import { showToast } from "@/lib/toast";
import type { BookedKind, BookedThing, CompanyBooking, Found, FoundTrip, InboxItem, TripCourse } from "@/lib/group-trip/types";
import { FormSheet, copyText, message } from "./ui";
import css from "./groupTrip.module.css";

type Thing = Omit<BookedThing, "id">;
export type BookedOp = { op: "save"; id: string; item: Thing } | { op: "save"; item: Thing } | { op: "found"; items: Thing[]; people: FoundTrip[] } | { op: "remove"; id: string };
export type InboxOp = { op: "add"; id: string; items: Thing[]; people: FoundTrip[] } | { op: "drop" | "retry"; id?: string };
type Crew = { id: string; name: string }[];
/** Whose screen it is. The company that won sees the same forms with its own words. */
type Side = "captain" | "company";
/** What the editor is open on: a saved booking's id, a new one, or the paste box. */
export type BookedOpen = string | { add: BookedKind } | "paste" | null;

const ICON = { tee: Flag, stay: BedDouble, ride: Car }, KIND = { tee: "golf", stay: "stay", ride: "travel" };
const long = (iso: string) => day(iso, { weekday: "short", month: "short", day: "numeric" });
const at = (d: string, t: string | null | undefined) => `${long(d)}${t ? `, ${clock(t)}` : ""}`;
const blank = (kind: BookedKind, days: string[], courses: TripCourse[], have: BookedThing[]): Thing => {
  const next = kind === "tee" ? courses.find((c) => !have.some((b) => b.courseId === c.id)) ?? courses[0] : null;
  return { kind, day: kind === "tee" ? "" : days[0], times: [], endDay: kind === "stay" ? days[days.length - 1] : null, endTime: null, title: next?.name ?? "", courseId: next?.id ?? null, address: null, phone: null, note: null, code: null };
};
const when = (b: Thing) => b.kind === "stay"
  ? `${b.day ? `In ${at(b.day, b.times[0])}` : "Pick the day you check in"}${b.endDay ? `. Out ${at(b.endDay, b.endTime)}` : ""}`
  : `${b.day ? long(b.day) : "Pick a day"}${b.times.length ? `, ${clocks(b.times)}` : b.kind === "tee" ? ", tee time to come" : ""}`;

/** The trip's own email address, with a copy button. */
export function TripAddress({ address, children }: { address: string; children: React.ReactNode }) {
  return (
    <div className={css.address}>
      <Forward size={22} aria-hidden="true" />
      <div><p>{children}</p><button type="button" onClick={async () => showToast((await copyText(address)) ? "Copied. Forward your email there." : "Couldn't copy. Press and hold the address instead.", "success")}><span>{address}</span><Copy size={17} aria-label="Copy" /></button></div>
    </div>
  );
}

function Card({ b, where, side = "captain", onEdit, busy }: { b: Thing; where: string; side?: Side; onEdit?: () => void; busy?: boolean }) {
  const I = ICON[b.kind];
  return (
    <article className={css.planItem} data-kind={KIND[b.kind]}>
      <I size={22} aria-hidden="true" />
      <div>
        <small>{when(b)}</small><b>{b.title}</b>
        {b.address && <p>{b.address}</p>}{b.note && <p>{b.note}</p>}
        {b.code && <p>Confirmation {b.code} <span className={css.mut}>({side === "company" ? "only you and the captain see this" : "only you see this"})</span></p>}
        {b.from && <p>Added by {b.from}</p>}
        {(b.kind !== "ride" || b.phone) && <p className={css.cardLinks}>
          {b.kind !== "ride" && <a href={mapLink(b.address ? `${b.title}, ${b.address}` : `${b.title}, ${where}`)} target="_blank" rel="noreferrer"><MapPin size={17} aria-hidden="true" />Directions</a>}
          {b.phone && <a href={`tel:${b.phone.replace(/[^+\d]/g, "")}`}><Phone size={17} aria-hidden="true" />Call</a>}
        </p>}
      </div>
      {onEdit && <button type="button" className={css.pen} aria-label={`Change ${b.title}`} disabled={busy} onClick={onEdit}><Pencil size={18} aria-hidden="true" /></button>}
    </article>
  );
}

function ThingForm({ start, title, side = "captain", days, courses, busy, saved, onSave, onRemove, onClose }: {
  side?: Side; start: Thing; title: string; days: string[]; courses: TripCourse[]; busy: boolean; saved: boolean; onSave: (t: Thing) => void; onRemove?: () => void; onClose: () => void;
}) {
  const [b, setB] = useState<Thing>({ ...start, times: start.times.length ? start.times : [""] });
  const [other, setOther] = useState(start.kind === "tee" && !courses.some((c) => c.id === start.courseId || c.name === start.title));
  const set = (x: Partial<Thing>) => setB({ ...b, ...x }), tee = b.kind === "tee", stay = b.kind === "stay";
  // People come early and stay late, but a round has to be on the trip.
  const wide = tee ? days : [addDays(days[0], -1), ...days, addDays(days[days.length - 1], 1)];
  const pick = (label: string, v: string | null, put: (d: string) => void, list: string[]) => (
    <label>{label}<select className={css.in} value={v ?? ""} onChange={(e) => put(e.target.value)}><option value="">Pick a day</option>{list.map((d) => <option key={d} value={d}>{long(d)}</option>)}</select></label>
  );
  const box = (label: string, k: "title" | "address" | "phone" | "note" | "code", max: number, placeholder: string) => (
    <label>{label}<input className={css.in} maxLength={max} type={k === "phone" ? "tel" : "text"} placeholder={placeholder} value={b[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} /></label>
  );
  const time = (i: number) => (v: string) => set({ times: b.times.map((t, j) => (j === i ? v : t)) });
  return (
    <FormSheet title={title} onClose={onClose} onSubmit={() => onSave({ ...b, times: b.times.filter(Boolean), courseId: other ? null : b.courseId })}>
      {tee && <label>Course<select className={css.in} value={other ? "other" : b.courseId ?? ""} onChange={(e) => {
        const c = courses.find((x) => x.id === e.target.value);
        setOther(!c); set(c ? { courseId: c.id, title: c.name } : { courseId: null, title: "" });
      }}>{courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}<option value="other">A different course</option></select></label>}
      {tee && other && box("Which course?", "title", 90, "Course name")}
      {stay && box(side === "company" ? "Where they're staying" : "Where you're staying", "title", 90, "Hotel, house or resort")}
      {b.kind === "ride" && box("What is it?", "title", 90, "Example: Sandhills Shuttle, 12 seat van")}
      {stay && box("Address", "address", 160, "So everyone can get directions")}
      {tee && <>
        {pick("Day", b.day, (d) => set({ day: d }), days)}
        <div className={css.times} role="group" aria-label="Tee times"><span>Tee times</span>
          {b.times.map((t, i) => <span key={i}><input className={css.in} type="time" aria-label={`Tee time ${i + 1}`} value={t} onChange={(e) => time(i)(e.target.value)} />{b.times.length > 1 && <button type="button" aria-label={`Take off tee time ${i + 1}`} onClick={() => set({ times: b.times.filter((_, j) => j !== i) })}><X size={18} aria-hidden="true" /></button>}</span>)}
          {b.times.length < 10 && <button type="button" className={css.more2} onClick={() => set({ times: [...b.times, ""] })}><Plus size={18} aria-hidden="true" />Another group</button>}
        </div>
      </>}
      {!tee && <div className={css.twoUp}>{pick(stay ? "Check in" : "Day", b.day, (d) => set({ day: d }), wide)}<label>{stay ? "From" : "Pickup time"}<input className={css.in} type="time" value={b.times[0] ?? ""} onChange={(e) => time(0)(e.target.value)} /></label></div>}
      {stay && <div className={css.twoUp}>{pick("Check out", b.endDay, (d) => set({ endDay: d || null }), wide)}<label>By<input className={css.in} type="time" value={b.endTime ?? ""} onChange={(e) => set({ endTime: e.target.value || null })} /></label></div>}
      {b.kind === "ride" && box("Pickup spot", "address", 160, "Example: RDU arrivals, door 3")}
      {!tee && box("Phone", "phone", 40, "For the day of")}
      {box("Details for the group", "note", 240, tee ? "Example: carts included, soft spikes only" : "Example: door code, parking, who has the keys")}
      {box(side === "company" ? "Confirmation number (only the captain sees this)" : "Confirmation number (only you see this)", "code", 60, "Optional")}
      <button type="submit" className={css.btn} disabled={busy || !b.title.trim() || !b.day}>{busy ? "Saving" : saved ? "Save" : "Add to the trip"}</button>
      {onRemove && <button type="button" className={css.ghost} disabled={busy} onClick={onRemove}>Take it off the trip</button>}
      <button type="button" className={css.ghost} onClick={onClose}>Never mind</button>
    </FormSheet>
  );
}

const legText = (p: FoundTrip) => [
  p.in && `Lands ${at(p.in.day, p.in.time)}${p.in.airport ? ` at ${p.in.airport}` : ""}${p.in.flight ? `, ${p.in.flight}` : ""}`, p.out && `Leaves ${at(p.out.day, p.out.time)}${p.out.airport ? ` from ${p.out.airport}` : ""}${p.out.flight ? `, ${p.out.flight}` : ""}`,
].filter((x): x is string => !!x);

/** What we got out of an email, for a person to say yes to. */
function ReviewSheet({ start, title, intro, side = "captain", where, days, courses, crew, busy, back, onSave, onClose }: {
  start: Found; title: string; intro: string; side?: Side; where: string; days: string[]; courses: TripCourse[]; crew: Crew; busy: boolean;
  back: { label: string; run: () => void }; onSave: (items: Thing[], people: FoundTrip[]) => void; onClose: () => void;
}) {
  const [found, setFound] = useState(start), [edit, setEdit] = useState<number | null>(null);
  if (edit != null) return (
    <ThingForm key={edit} start={found.items[edit]} title="Fix the details" side={side} days={days} courses={courses} busy={false} saved onClose={() => setEdit(null)}
      onSave={(t) => { setFound({ ...found, items: found.items.map((x, i) => (i === edit ? t : x)) }); setEdit(null); }}
      onRemove={() => { setFound({ ...found, items: found.items.filter((_, i) => i !== edit) }); setEdit(null); }} />
  );
  const undated = found.items.filter((x) => !x.day).length, nobody = found.people.filter((p) => !p.golferId).length, n = found.items.length + found.people.length;
  const person = (i: number, p: FoundTrip | null) => setFound({ ...found, people: p ? found.people.map((x, j) => (j === i ? p : x)) : found.people.filter((_, j) => j !== i) });
  return (
    <FormSheet title={title} onClose={onClose} onSubmit={() => onSave(found.items, found.people)}>
      <p className={css.sheetText} style={{ margin: 0 }}>{intro}</p>
      {found.check.length > 0 && <ul className={css.replyCheck}>{found.check.map((c) => <li key={c}>{c}</li>)}</ul>}
      <div className={css.onSheet}>
        {found.items.map((b, i) => <Card key={i} b={b} where={where} side={side} onEdit={() => setEdit(i)} />)}
        {found.people.map((p, i) => (
          <article key={`p${i}`} className={css.planItem} data-kind="travel">
            <Plane size={22} aria-hidden="true" />
            <div>
              <select className={css.in} aria-label={`Who is ${p.who}'s flight for?`} value={p.golferId ?? ""} onChange={(e) => person(i, { ...p, golferId: e.target.value || null })}><option value="">Who is {p.who}?</option>{crew.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
              {legText(p).map((x) => <p key={x}>{x}</p>)}
            </div>
            <button type="button" className={css.pen} aria-label={`Take off ${p.who}'s flight`} onClick={() => person(i, null)}><X size={18} aria-hidden="true" /></button>
          </article>
        ))}
      </div>
      {!n && <p className={css.sheetText}>You took everything off.</p>}
      <button type="submit" className={css.btn} disabled={busy || !n || undated > 0 || nobody > 0}>{busy ? "Adding" : undated ? `${undated} still ${undated === 1 ? "needs" : "need"} a day` : nobody ? "Say who each flight is for" : n === 1 ? "Add it to the trip" : `Add all ${n} to the trip`}</button>
      <button type="button" className={css.ghost} disabled={busy} onClick={back.run}>{back.label}</button>
    </FormSheet>
  );
}

/** Paste an email, check what we found, then it goes on the trip. */
function PasteSheet({ where, side = "captain", days, courses, crew, busy, onRead, onSave, onByHand, onClose }: {
  where: string; side?: Side; days: string[]; courses: TripCourse[]; crew: Crew; busy: boolean; onRead: (text: string) => Promise<Found>; onSave: (items: Thing[], people: FoundTrip[]) => void; onByHand: () => void; onClose: () => void;
}) {
  const [text, setText] = useState(""), [reading, setReading] = useState(false), [err, setErr] = useState(""), [found, setFound] = useState<Found | null>(null);
  if (found) return <ReviewSheet start={found} title="Did we get this right?" intro="Check it against your email. Tap the pencil to fix anything. Nobody sees it until you add it." side={side} where={where} days={days} courses={courses} crew={crew} busy={busy} back={{ label: "Paste a different one", run: () => setFound(null) }} onSave={onSave} onClose={onClose} />;
  return (
    <FormSheet title="Paste a confirmation" onClose={onClose} onSubmit={async () => {
      setReading(true); setErr("");
      try { setFound(await onRead(text)); } catch (e) { setErr(message(e)); }
      setReading(false);
    }}>
      <p className={css.sheetText} style={{ margin: 0 }}>{side === "company" ? "Paste the confirmation or itinerary you'd send them. Our AI pulls out the tee times, rooms and rides for you to check. We don't keep the email." : "Copy the whole email from the course, hotel, airline or travel company. Our AI pulls out the details for you to check. We don't keep the email."}</p>
      <textarea className={css.in} rows={8} maxLength={20000} aria-label="Confirmation email" placeholder="Paste it here" value={text} onChange={(e) => setText(e.target.value)} />
      {err && <p role="alert" className={css.sheetErr}><AlertTriangle size={20} aria-hidden="true" />{err}</p>}
      <button type="submit" className={css.btn} disabled={reading || text.trim().length < 30}>{reading ? "Reading it, about 10 seconds" : "Read it"}</button>
      <button type="button" className={css.ghost} disabled={reading} onClick={onByHand}>Add it by hand</button>
      <button type="button" className={css.ghost} onClick={onClose}>Never mind</button>
    </FormSheet>
  );
}

const ADD: Record<BookedKind, string> = { tee: "Add a tee time", stay: "Add where you're staying", ride: "Add a ride" };
/** Every sheet for adding or changing a booking, for the captain or the company. */
function Sheets({ booked, side = "captain", days, courses, crew, where, busy, open, onOpen, onAct, onRead }: {
  booked: BookedThing[]; side?: Side; days: string[]; courses: TripCourse[]; crew: Crew; where: string; busy: boolean; open: BookedOpen; onOpen: (o: BookedOpen) => void; onAct: (op: BookedOp) => Promise<boolean>; onRead: (text: string) => Promise<Found>;
}) {
  const [picking, setPicking] = useState(false), done = async (op: BookedOp) => { if (await onAct(op)) onOpen(null); };
  const now = typeof open === "string" && open !== "paste" ? booked.find((b) => b.id === open) : null, add = open && typeof open === "object" ? open.add : null;
  return (
    <>
      {open === "paste" && !picking && <PasteSheet where={where} side={side} days={days} courses={courses} crew={crew} busy={busy} onRead={onRead} onClose={() => onOpen(null)} onByHand={() => { onOpen(null); setPicking(true); }} onSave={(items, people) => done({ op: "found", items, people })} />}
      {picking && <FormSheet title="What's booked?" onClose={() => setPicking(false)}>
        {(["tee", "stay", "ride"] as const).map((k) => <button key={k} type="button" className={css.btn} onClick={() => { setPicking(false); onOpen({ add: k }); }}>{k === "tee" ? "A tee time" : k === "stay" ? "A place to stay" : "A ride"}</button>)}
        <button type="button" className={css.ghost} onClick={() => setPicking(false)}>Never mind</button>
      </FormSheet>}
      {add && <ThingForm key={add} start={blank(add, days, courses, booked)} title={side === "company" && add === "stay" ? "Add where they're staying" : ADD[add]} side={side} days={days} courses={courses} busy={busy} saved={false} onClose={() => onOpen(null)} onSave={(item) => done({ op: "save", item })} />}
      {now && <ThingForm key={now.id} start={now} title="Change the booking" side={side} days={days} courses={courses} busy={busy} saved onClose={() => onOpen(null)} onSave={(item) => done({ op: "save", id: now.id, item })} onRemove={() => done({ op: "remove", id: now.id })} />}
    </>
  );
}
const AddButtons = ({ first, busy, onOpen, children }: { first: boolean; busy: boolean; onOpen: (o: BookedOpen) => void; children?: React.ReactNode }) => (
  <div className={css.bookedAdd}>
    <button type="button" className={first ? css.btn : css.ghost} disabled={busy} onClick={() => onOpen("paste")}><ClipboardPaste size={18} strokeWidth={2.4} aria-hidden="true" />Paste a confirmation</button>
    {(["tee", "stay", "ride"] as const).map((k) => { const I = ICON[k]; return <button key={k} type="button" className={css.ghost} disabled={busy} onClick={() => onOpen({ add: k })}><I size={18} strokeWidth={2.4} aria-hidden="true" />{k === "tee" ? "Tee time" : k === "stay" ? "Place to stay" : "Ride"}</button>; })}
    {children}
  </div>
);

/** On the winning company's private page. Whatever they add shows up for the whole group. */
export function CompanyBookings({ booking, busy, onAct, onRead }: { booking: CompanyBooking; busy: boolean; onAct: (op: BookedOp) => Promise<boolean>; onRead: (text: string) => Promise<Found> }) {
  const [open, setOpen] = useState<BookedOpen>(null), { booked, days, courses, rounds, where } = booking, tees = booked.filter((b) => b.kind === "tee").length;
  if (days.length < 2) return null;
  return (
    <section className={css.booked} aria-labelledby="booked">
      <h2 id="booked">What you&apos;ve booked for them</h2>
      <p className={css.lead}>{!booked.length ? "Add tee times, rooms and rides as you book them. They go straight onto the group's trip page, so you don't have to send an itinerary." : `${tees >= rounds ? "Every round has a tee time." : `${tees} of ${rounds} rounds have a tee time.`}${booked.some((b) => b.kind === "stay") ? "" : " Nowhere to stay yet."} The group can see all of this now. Change a time here and the captain hears about it.`}</p>
      {booked.length > 0 && <div className={css.bookedList}>{booked.map((b) => <Card key={b.id} b={b} where={where} side="company" busy={busy} onEdit={() => setOpen(b.id)} />)}</div>}
      <AddButtons first={!booked.length} busy={busy} onOpen={setOpen} />
      <Sheets booked={booked} side="company" days={days} courses={courses} crew={[]} where={where} busy={busy} open={open} onOpen={setOpen} onAct={onAct} onRead={onRead} />
    </section>
  );
}

/** What the group sees: real times and places, nothing to change. */
export function BookedList({ booked, where }: { booked: BookedThing[]; where: string }) {
  if (!booked.length) return null;
  const order = (b: BookedThing) => (b.kind === "stay" ? 0 : b.kind === "tee" ? 1 : 2);
  return (
    <section className={css.booked} aria-labelledby="booked">
      <h2 id="booked">What&apos;s booked</h2>
      <div className={css.bookedList}>{[...booked].sort((a, b) => order(a) - order(b)).map((b) => <Card key={b.id} b={b} where={where} />)}</div>
    </section>
  );
}

export function BookedDetails({ booked, days, courses, crew, rounds, where, busy, open, address, company, inbox, onOpen, onAct, onInbox, onRead, onTell }: {
  booked: BookedThing[]; days: string[]; courses: TripCourse[]; crew: Crew; rounds: number; where: string; busy: boolean; /** Where to forward confirmations. */ address: string | null; /** The company they picked. */ company: string | null; inbox: InboxItem[];
  open: BookedOpen; onOpen: (o: BookedOpen) => void; onAct: (op: BookedOp) => Promise<boolean>; onInbox: (op: InboxOp) => Promise<boolean>; onRead: (text: string) => Promise<Found>; onTell: (t: string) => void;
}) {
  const [look, setLook] = useState<string | null>(null);
  if (days.length < 2) return null;
  const tees = booked.filter((b) => b.kind === "tee"), stay = booked.some((b) => b.kind === "stay"), it = inbox.find((x) => x.id === look);
  const list = [...booked].sort((a, b) => Number(b.kind === "stay") - Number(a.kind === "stay"));
  return (
    <section className={css.booked} aria-labelledby="booked">
      <h2 id="booked">What&apos;s booked</h2>
      <p className={css.lead}>{!booked.length ? company ? `${company} adds the tee times, rooms and rides here as they book them. You don't have to type anything in.` : "Once something's booked, it goes here, on everyone's trip page and into the day by day."
        : `${tees.length >= rounds ? "Every round has a tee time." : tees.length ? `${tees.length} of ${rounds} rounds have a tee time.` : "No tee times yet."} ${stay ? "" : "Nowhere to stay yet."}`}</p>
      {inbox.map((x) => (
        <div key={x.id} className={css.inbox}>
          <MailOpen size={22} aria-hidden="true" />
          <p>{x.found ? <><b>{x.from} forwarded {[x.found.items.length && "a booking", x.found.people.length && "a flight"].filter(Boolean).join(" and ")}.</b> Take a quick look before it goes on.</> : <><b>{x.from} forwarded an email</b> we couldn&apos;t read yet. We&apos;ll keep trying.</>}</p>
          <span><button type="button" className={css.btn} disabled={busy} onClick={() => (x.found ? setLook(x.id) : onInbox({ op: "retry" }))}>{x.found ? "Check it" : "Try again"}</button><button type="button" className={css.link} disabled={busy} onClick={() => onInbox({ op: "drop", id: x.id })}>Ignore</button></span>
        </div>
      ))}
      {list.length > 0 && <div className={css.bookedList}>{list.map((b) => <Card key={b.id} b={b} where={where} busy={busy} onEdit={() => onOpen(b.id)} />)}</div>}
      {address && <TripAddress address={address}><b>Booked it yourself? Forward the confirmation here</b> from the email you use on this trip and it goes on by itself. Anyone else&apos;s waits for your okay.</TripAddress>}
      <AddButtons first={!booked.length && !address && !company} busy={busy} onOpen={onOpen}>
        {booked.length > 0 && <button type="button" className={css.btn} disabled={busy} onClick={() => onTell(`${[tees.length && "tee times", stay && "where we're staying", booked.some((b) => b.kind === "ride") && "rides"].filter(Boolean).join(", ").replace(/, ([^,]*)$/, " and $1").replace(/^./, (c) => c.toUpperCase())} ${booked.length === 1 && !tees.length ? "is" : "are"} on the trip page. Take a look and add when you get in.`)}><Megaphone size={18} strokeWidth={2.4} aria-hidden="true" />Tell the group</button>}
      </AddButtons>
      <Sheets booked={booked} days={days} courses={courses} crew={crew} where={where} busy={busy} open={open} onOpen={onOpen} onAct={onAct} onRead={onRead} />
      {it?.found && <ReviewSheet key={it.id} start={it.found} title={`From ${it.from}`} intro="Tap the pencil to fix anything. Nobody in the group sees it until you add it." where={where} days={days} courses={courses} crew={crew} busy={busy} back={{ label: "Not for this trip", run: async () => { if (await onInbox({ op: "drop", id: it.id })) setLook(null); } }}
        onSave={async (items, people) => { if (await onInbox({ op: "add", id: it.id, items, people })) setLook(null); }} onClose={() => setLook(null)} />}
    </section>
  );
}
