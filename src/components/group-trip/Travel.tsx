"use client";

import { useState } from "react";
import { Car, CarFront, Megaphone, Pencil, Plane, Plus, MoonStar } from "lucide-react";
import { clock, mins, rides } from "@/lib/group-trip/booked";
import { addDays, day } from "@/lib/group-trip/format";
import type { TravelLegView } from "@/lib/group-trip/types";
import { TripAddress } from "./Booked";
import { FormSheet } from "./ui";
import css from "./groupTrip.module.css";

type Leg = { how: "fly" | "drive"; day: string; time: string; flight: string; airport: string };
type Way = "in" | "out";
export type TravelSave = { golferId: string; in: Leg | null; out: Leg | null };
const long = (iso: string) => day(iso, { weekday: "short", month: "short", day: "numeric" });
const names = (n: string[]) => (n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

function LegFields({ way, leg, days, onChange }: { way: Way; leg: Leg; days: string[]; onChange: (l: Leg) => void }) {
  const inn = way === "in", fly = leg.how === "fly", id = `leg-${way}`;
  return (
    <fieldset className={css.leg}>
      <legend>{inn ? "Getting there" : "Heading home"}</legend>
      <div className={css.twoUp} role="group" aria-label={inn ? "How you're getting there" : "How you're getting home"}>
        {(["fly", "drive"] as const).map((h) => <button key={h} type="button" className={css.toggle} aria-pressed={leg.how === h} onClick={() => onChange({ ...leg, how: h })}>{h === "fly" ? <Plane size={19} aria-hidden="true" /> : <CarFront size={19} aria-hidden="true" />}{h === "fly" ? "Flying" : "Driving"}</button>)}
      </div>
      <div className={css.twoUp}>
        <label htmlFor={`${id}-day`}>{inn ? (fly ? "Day you land" : "Day you get in") : "Day you leave"}<select id={`${id}-day`} className={css.in} value={leg.day} onChange={(e) => onChange({ ...leg, day: e.target.value })}><option value="">Not sure yet</option>{days.map((d) => <option key={d} value={d}>{long(d)}</option>)}</select></label>
        <label htmlFor={`${id}-time`}>{inn ? (fly ? "Landing time" : "Around what time") : fly ? "Takeoff time" : "Around what time"}<input id={`${id}-time`} className={css.in} type="time" value={leg.time} onChange={(e) => onChange({ ...leg, time: e.target.value })} /></label>
      </div>
      {fly && <div className={css.twoUp}>
        <label htmlFor={`${id}-fl`}>Flight<input id={`${id}-fl`} className={css.in} maxLength={30} placeholder="Delta 1432" value={leg.flight} onChange={(e) => onChange({ ...leg, flight: e.target.value })} /></label>
        <label htmlFor={`${id}-ap`}>{inn ? "Landing at" : "Flying out of"}<input id={`${id}-ap`} className={css.in} maxLength={3} autoCapitalize="characters" placeholder="RDU" value={leg.airport} onChange={(e) => onChange({ ...leg, airport: e.target.value.toUpperCase().replace(/[^A-Z]/g, "") })} /></label>
      </div>}
    </fieldset>
  );
}

/**
 * Who lands when, and who could share a ride. Everyone adds their own, and the
 * captain can fill one in for anybody.
 */
export default function Travel({ golfers, legs, me, captain, address, days, overnight, note, airport, busy, onSave, onAsk }: {
  golfers: { id: string; name: string; /** Names this phone could still be. */ free: boolean }[]; legs: TravelLegView[]; me: string | null; captain: boolean; /** Where to forward airline emails. */ address: string | null;
  days: string[]; /** Most people land the morning after the trip starts. */ overnight: boolean; /** What we'd suggest for whoever is looking. */ note?: string | null; airport: string; busy: boolean;
  onSave: (b: TravelSave) => Promise<boolean>; onAsk?: (waiting: string[]) => void;
}) {
  const [edit, setEdit] = useState<{ id: string; in: Leg; out: Leg } | null>(null);
  if (days.length < 2) return null;
  const last = days[days.length - 1], range = [addDays(days[0], -1), ...days, addDays(last, 1)];
  const start = (id: string) => {
    const has = (w: Way) => legs.find((l) => l.golferId === id && l.way === w);
    const leg = (w: Way, d: string): Leg => { const l = has(w); return l ? { how: l.how, day: l.day, time: l.time ?? "", flight: l.flight ?? "", airport: l.airport ?? "" } : { how: has(w === "in" ? "out" : "in")?.how ?? "fly", day: has(w === "in" ? "out" : "in") ? "" : d, time: "", flight: "", airport }; };
    setEdit({ id, in: leg("in", days[overnight ? 1 : 0]), out: leg("out", last) });
  };
  const inn = legs.filter((l) => l.way === "in"), out = legs.filter((l) => l.way === "out"), waiting = golfers.filter((g) => !inn.some((l) => l.golferId === g.id));
  const mine = me && legs.some((l) => l.golferId === me), who = golfers.find((g) => g.id === edit?.id), self = !edit || !captain || edit.id === me;
  const list = (ls: TravelLegView[], way: Way) => {
    const ds = [...new Set(ls.map((l) => l.day))];
    return (
      <>
        {ds.map((d) => (
          <div key={d} className={css.flightDay}>
            <h4>{long(d)}</h4>
            <ul>{ls.filter((l) => l.day === d).map((l) => (
              <li key={l.golferId}>
                <b>{l.time ? clock(l.time) : "No time yet"}</b>
                <span>{l.how === "fly" ? <Plane size={18} aria-label="Flying" /> : <CarFront size={18} aria-label="Driving" />}<span><b>{l.name}</b>{l.how === "drive" ? " driving" : [l.flight, l.airport && `${way === "in" ? "into" : "out of"} ${l.airport}`].filter(Boolean).length ? ` ${[l.flight, l.airport && `${way === "in" ? "into" : "out of"} ${l.airport}`].filter(Boolean).join(" ")}` : " flying"}</span></span>
                {(captain || l.golferId === me) && <button type="button" className={css.pen} aria-label={`Change ${l.name}'s plans`} disabled={busy} onClick={() => start(l.golferId)}><Pencil size={17} aria-hidden="true" /></button>}
              </li>
            ))}</ul>
          </div>
        ))}
        {rides(ls).map((g) => { const gap = mins(g[g.length - 1].time!) - mins(g[0].time!); return (
          <p key={g[0].golferId} className={css.share}><Car size={20} aria-hidden="true" /><span><b>{names(g.map((l) => l.name))}</b> {way === "in" ? "land" : "fly out"} {gap ? `within ${gap} minutes` : "at the same time"} at {g[0].airport} on {day(g[0].day, { weekday: "long" })}, so they could share a ride.</span></p>
        ); })}
      </>
    );
  };
  return (
    <section className={css.booked} aria-labelledby="travel">
      <h2 id="travel">{inn.length ? "Who lands when" : "When do you get in?"}</h2>
      <p className={css.lead}>{!inn.length ? "Everyone adds their own, so you know who to wait for and who can share a ride." : waiting.length ? `Still waiting on ${names(waiting.map((g) => g.name))}.` : "That's everyone."}</p>
      {note && !mine && <p className={css.redeye}><MoonStar size={17} strokeWidth={2.4} aria-hidden="true" />{note}</p>}
      {inn.length > 0 && <div className={css.flightBox}>{list(inn, "in")}</div>}
      {out.length > 0 && <details className={css.more}><summary>Who leaves when</summary><div className={css.flightBox} style={{ marginTop: 4 }}>{list(out, "out")}</div></details>}
      {address && waiting.length > 0 && <TripAddress address={address}><b>Booked a flight? Forward the airline&apos;s email here</b> and we&apos;ll put your times on.</TripAddress>}
      <div className={css.bookedAdd}>
        {!mine && <button type="button" className={css.btn} disabled={busy} onClick={() => start(me ?? "")}><Plus size={18} strokeWidth={2.4} aria-hidden="true" />{address ? "Type it in" : "Add yours"}</button>}
        {mine && !captain && <button type="button" className={css.ghost} disabled={busy} onClick={() => start(me)}><Pencil size={17} aria-hidden="true" />Change yours</button>}
        {captain && waiting.filter((g) => g.id !== me).length > 0 && <>
          {onAsk && <button type="button" className={mine ? css.btn : css.ghost} onClick={() => onAsk(waiting.filter((g) => g.id !== me).map((g) => g.name))}><Megaphone size={18} strokeWidth={2.4} aria-hidden="true" />Ask the group</button>}
          <label className={css.addFor}><span className={css.srOnly}>Add for someone else</span><select className={css.in} value="" disabled={busy} onChange={(e) => e.target.value && start(e.target.value)}><option value="">Add for someone else</option>{waiting.filter((g) => g.id !== me).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        </>}
      </div>
      {edit && <FormSheet title={self ? "How are you getting there?" : `How is ${who?.name ?? "this golfer"} getting there?`} onClose={() => setEdit(null)} onSubmit={async () => { if (await onSave({ golferId: edit.id, in: edit.in.day ? edit.in : null, out: edit.out.day ? edit.out : null })) setEdit(null); }}>
        {!me && !captain && <label>Which one are you?<select className={css.in} value={edit.id} onChange={(e) => setEdit({ ...edit, id: e.target.value })}><option value="">Pick your name</option>{golfers.filter((g) => g.free).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>}
        <LegFields way="in" leg={edit.in} days={range} onChange={(l) => setEdit({ ...edit, in: l })} />
        <LegFields way="out" leg={edit.out} days={range} onChange={(l) => setEdit({ ...edit, out: l })} />
        <p className={css.sheetText} style={{ margin: 0 }}>Everyone on the trip can see this. Leave your booking code out of it.</p>
        <button type="submit" className={css.btn} disabled={busy || !edit.id || (!edit.in.day && !edit.out.day)}>{busy ? "Saving" : "Save"}</button>
        <button type="button" className={css.ghost} onClick={() => setEdit(null)}>Never mind</button>
      </FormSheet>}
    </section>
  );
}
