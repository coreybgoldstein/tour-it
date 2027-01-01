"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Flag, Lightbulb, MessageCircle, Moon, PartyPopper, Pencil, Plane, Plus, ThumbsDown, ThumbsUp, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { day } from "@/lib/group-trip/format";
import { PARTS, PLAN_KINDS, type Part, type PlanItem, type PlanKind, type PlanNote, type PlanView } from "@/lib/group-trip/types";
import { fontVars } from "./fonts";
import css from "./groupTrip.module.css";

const PART: Record<Part, string> = { morning: "Morning", midday: "Midday", afternoon: "Afternoon", evening: "Evening" };
const KIND: Record<PlanKind, [LucideIcon, string]> = { golf: [Flag, "Golf"], food: [UtensilsCrossed, "Food"], fun: [PartyPopper, "Fun"], travel: [Plane, "Travel"], free: [Moon, "Free time"] };
const names = (n: PlanNote[]) => n.map((x) => x.name).join(", ");

type Draft = Omit<PlanItem, "id"> & { id: string | null };
export type PlanOp = { op: "save"; id?: string; item: Omit<PlanItem, "id"> } | { op: "remove" | "useIdea" | "dropIdea"; id: string } | { op: "reset" };
export type Weigh = { itemId?: string; day?: string; vote?: number; text?: string; remove?: string };

/** Bottom sheet for changing one thing on the plan. */
function EditSheet({ start, days, busy, onSave, onRemove, onClose }: { start: Draft; days: string[]; busy: boolean; onSave: (d: Draft) => void; onRemove: () => void; onClose: () => void }) {
  const [d, setD] = useState(start), box = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    box.current?.focus(); // not the text box, so the keyboard doesn't cover the sheet
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("keydown", esc); back?.focus?.(); };
  }, [onClose]);
  const title = start.id ? "Change the plan" : "Add to the plan";
  return (
    <>
      <div className="tourit-sheet-backdrop" onClick={onClose} />
      <div className="tourit-sheet tourit-sheet--auto" role="dialog" aria-modal="true" aria-label={title}>
        <form ref={box} tabIndex={-1} className={`${css.sheet} ${css.planSheet} ${fontVars}`} style={{ width: "100%" }} onSubmit={(e) => { e.preventDefault(); if (d.title.trim()) onSave(d); }}>
          <div className="tourit-sheet-grip" style={{ margin: "0 auto" }} />
          <h2 className={css.sheetTitle}>{title}</h2>
          <label>What<input className={css.in} maxLength={90} value={d.title} placeholder="Example: Dinner at the pub" onChange={(e) => setD({ ...d, title: e.target.value })} /></label>
          <div className={css.three}>
            <label>Day<select className={css.in} value={d.day} onChange={(e) => setD({ ...d, day: e.target.value })}>{days.map((x) => <option key={x} value={x}>{day(x, { weekday: "short", month: "short", day: "numeric" })}</option>)}</select></label>
            <label>When<select className={css.in} value={d.part} onChange={(e) => setD({ ...d, part: e.target.value as Part })}>{PARTS.map((x) => <option key={x} value={x}>{PART[x]}</option>)}</select></label>
            <label>Type<select className={css.in} value={d.kind} onChange={(e) => setD({ ...d, kind: e.target.value as PlanKind })}>{PLAN_KINDS.map((x) => <option key={x} value={x}>{KIND[x][1]}</option>)}</select></label>
          </div>
          <label>Details<input className={css.in} maxLength={240} value={d.note} placeholder="Time, address, who's driving" onChange={(e) => setD({ ...d, note: e.target.value })} /></label>
          <button type="submit" className={css.btn} disabled={busy || !d.title.trim()}>{busy ? "Saving" : "Save"}</button>
          {start.id && <button type="button" className={css.ghost} disabled={busy} onClick={onRemove}>Take it off the plan</button>}
          <button type="button" className={css.ghost} onClick={onClose}>Never mind</button>
        </form>
      </div>
    </>
  );
}

/** One line to type in, for comments and ideas. */
function Say({ label, start = "", placeholder, onSend, onClose }: { label: string; start?: string; placeholder: string; onSend: (t: string) => void; onClose: () => void }) {
  const [t, setT] = useState(start);
  return (
    <form className={css.say} onSubmit={(e) => { e.preventDefault(); if (t.trim() || start) { onSend(t.trim()); onClose(); } }}>
      <input autoFocus className={css.in} aria-label={label} maxLength={200} placeholder={placeholder} value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }} />
      <button type="submit" className={css.btn} disabled={!t.trim() && !start}>Send</button>
    </form>
  );
}

/**
 * The day by day. The captain changes it (`onPlan`). Everyone else gives a
 * thumbs up or down, comments and adds ideas (`onWeigh`).
 */
export default function PlanBoard({ plan, busy, captain, food, onPlan, onBooked, onWeigh, children }: {
  plan: PlanView; busy: boolean; captain: string; /** Allergies and diets. Only ever passed on the captain's own page. */ food?: string; onPlan?: (op: PlanOp) => Promise<boolean>; /** Opens a booking, which is changed in its own place. */ onBooked?: (id: string) => void; onWeigh?: (w: Weigh) => void; children?: React.ReactNode;
}) {
  const [edit, setEdit] = useState<Draft | null>(null);
  const [say, setSay] = useState<string | null>(null);
  const ideas = plan.notes.filter((n) => !n.itemId), set = plan.items.some((x) => x.booked);
  const some = set ? "Anything marked booked is set." : "Nothing here is booked yet.";
  return (
    <section className={css.plan} aria-labelledby="plan">
      <div className={`${css.row} ${css.between}`}>
        <h2 id="plan">Day by day</h2>
        {onPlan && !plan.draft && <button type="button" className={css.link} disabled={busy} onClick={() => onPlan({ op: "reset" })}>Go back to our draft</button>}
      </div>
      <p className={css.hint}>{onPlan ? `${plan.draft ? "Here's a first draft to get you going." : "This is your version."} Change anything you like. The group sees it on the group link, where they can vote on each piece and add ideas. ${some}`
        : `${plan.draft ? "A first draft." : `${captain}'s plan so far.`} ${some} Give ${set ? "the rest" : "each piece"} a thumbs up or down, and add your own ideas. ${captain} makes the final call.`}</p>
      {children}
      <ol className={css.days}>
        {plan.days.map((iso, i) => {
          const items = plan.items.filter((x) => x.day === iso), mine = ideas.filter((n) => n.day === iso);
          return (
            <li key={iso}>
              <h3><small>Day {i + 1}</small>{day(iso, { weekday: "short", month: "short", day: "numeric" })}</h3>
              <div>
                {items.map((x) => {
                  const [I] = KIND[x.kind], on = plan.notes.filter((n) => n.itemId === x.id), up = on.filter((n) => n.vote > 0), down = on.filter((n) => n.vote < 0), me = on.find((n) => n.mine);
                  return (
                    <article key={x.id} className={css.planItem} data-kind={x.kind} data-booked={!!x.booked}>
                      <I size={22} aria-hidden="true" />
                      <div>
                        <small>{x.booked?.when || PART[x.part]}{x.booked && <span className={css.isBooked}><Check size={15} strokeWidth={3} aria-hidden="true" />Booked</span>}</small><b>{x.title}</b>{x.note && <p>{x.note}</p>}{food && x.kind === "food" && <p className={css.foodNeed}><AlertTriangle size={16} strokeWidth={2.4} aria-hidden="true" /><span>When you book, tell them: {food}</span></p>}
                        {on.filter((n) => n.text).map((n) => <p key={n.id} className={css.comment}><b>{n.name}:</b> {n.text}</p>)}
                        {onWeigh && !x.booked ? (
                          <div className={css.thumbs}>
                            <button type="button" aria-pressed={me?.vote === 1} aria-label={`Thumbs up for ${x.title}`} disabled={busy} onClick={() => onWeigh({ itemId: x.id, vote: me?.vote === 1 ? 0 : 1 })}><ThumbsUp size={18} aria-hidden="true" />{up.length || ""}</button>
                            <button type="button" aria-pressed={me?.vote === -1} aria-label={`Thumbs down for ${x.title}`} disabled={busy} onClick={() => onWeigh({ itemId: x.id, vote: me?.vote === -1 ? 0 : -1 })}><ThumbsDown size={18} aria-hidden="true" />{down.length || ""}</button>
                            <button type="button" aria-expanded={say === x.id} disabled={busy} onClick={() => setSay(say === x.id ? null : x.id)}><MessageCircle size={18} aria-hidden="true" />{me?.text ? "Edit" : "Comment"}</button>
                          </div>
                        ) : (up.length > 0 || down.length > 0) && <p className={css.tally}>{up.length > 0 && <span><ThumbsUp size={17} aria-label="Thumbs up" />{names(up)}</span>}{down.length > 0 && <span data-no="true"><ThumbsDown size={17} aria-label="Thumbs down" />{names(down)}</span>}</p>}
                        {onWeigh && say === x.id && <Say key={x.id} label={`Comment on ${x.title}`} start={me?.text ?? ""} placeholder="What do you think?" onSend={(text) => onWeigh({ itemId: x.id, text })} onClose={() => setSay(null)} />}
                      </div>
                      {onPlan && <button type="button" className={css.pen} aria-label={`Change ${x.title}`} disabled={busy} onClick={() => (x.booked && onBooked ? onBooked(x.booked.id) : setEdit(x))}><Pencil size={18} aria-hidden="true" /></button>}
                    </article>
                  );
                })}
                {mine.map((n) => (
                  <div key={n.id} className={css.idea}>
                    <Lightbulb size={20} aria-hidden="true" /><p><b>{n.mine && onWeigh ? "Your" : `${n.name}'s`} idea:</b> {n.text}</p>
                    {onPlan ? <span><button type="button" className={css.link} disabled={busy} onClick={() => onPlan({ op: "useIdea", id: n.id })}>Add it</button><button type="button" className={css.link} disabled={busy} onClick={() => onPlan({ op: "dropIdea", id: n.id })}>No thanks</button></span>
                      : n.mine && onWeigh && <button type="button" className={css.link} disabled={busy} onClick={() => onWeigh({ remove: n.id })}>Take it back</button>}
                  </div>
                ))}
                {onPlan && <button type="button" className={css.addTo} disabled={busy} onClick={() => setEdit({ id: null, day: iso, part: "evening", kind: "fun", title: "", note: "" })}><Plus size={18} aria-hidden="true" />Add something</button>}
                {onWeigh && (say === iso ? <Say label={`Idea for ${day(iso)}`} placeholder="Example: Topgolf after dinner" onSend={(text) => onWeigh({ day: iso, text })} onClose={() => setSay(null)} />
                  : <button type="button" className={css.addTo} disabled={busy} onClick={() => setSay(iso)}><Lightbulb size={18} aria-hidden="true" />Suggest something</button>)}
              </div>
            </li>
          );
        })}
      </ol>
      {edit && onPlan && <EditSheet key={edit.id ?? "new"} start={edit} days={plan.days} busy={busy} onClose={() => setEdit(null)}
        onSave={async ({ id, ...item }) => { if (await onPlan({ op: "save", ...(id ? { id } : {}), item: { day: item.day, part: item.part, kind: item.kind, title: item.title, note: item.note } })) setEdit(null); }}
        onRemove={async () => { if (edit.id && await onPlan({ op: "remove", id: edit.id })) setEdit(null); }} />}
    </section>
  );
}
