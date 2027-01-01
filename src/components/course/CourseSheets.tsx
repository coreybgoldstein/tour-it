"use client";

// The scorecard and caddie book pop-ups on a course page. They only show things.
// Editing the scorecard still lives in the page.
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";
import css from "./sheets.module.css";

function Sheet({ title, sub, onClose, children }: { title: string; sub: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const was = document.body.style.overflow, from = document.activeElement as HTMLElement | null, esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.body.style.overflow = "hidden"; document.addEventListener("keydown", esc); box.current?.focus();
    return () => { document.body.style.overflow = was; document.removeEventListener("keydown", esc); from?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <div className={css.back} onClick={onClose}>
      <div ref={box} className={css.sheet} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} style={{ outline: "none" }} onClick={(e) => e.stopPropagation()}>
        <div className={css.top}><div><h2>{title}</h2><p>{sub}</p></div><button type="button" className={css.x} onClick={onClose} aria-label="Close"><X size={24} aria-hidden="true" /></button></div>
        {children}
      </div>
    </div>, document.body);
}

type CardHole = { holeNumber: number; par: number | null; yardage: number | null; handicapRank: number | null };
const sum = (hs: CardHole[], k: "par" | "yardage") => hs.reduce((s, h) => s + (h[k] || 0), 0);

export function ScorecardSheet({ name, holes, tees, photo, onEdit, onPhoto, onClose }: {
  name: string; holes: CardHole[]; tees: { label: string; swatch: string; slope: number | null; rating: number | null }[]; photo: string | null; onEdit: () => void; onPhoto: () => void; onClose: () => void;
}) {
  const nines = holes.length > 9 ? [["Out", holes.slice(0, 9)] as const, ["In", holes.slice(9, 18)] as const] : [["Total", holes] as const];
  const yards = sum(holes, "yardage"), ranks = holes.some((h) => h.handicapRank);
  return (
    <Sheet title="Scorecard" sub={name} onClose={onClose}>
      {holes.length > 0 ? <>
        <div className={css.cards}>{nines.map(([label, hs]) => (
          <table key={label} className={css.card}>
            <thead><tr><th scope="col">Hole</th>{hs.map((h) => <th key={h.holeNumber} scope="col">{h.holeNumber}</th>)}<th scope="col">{label}</th></tr></thead>
            <tbody>
              <tr className={css.par}><th scope="row">Par</th>{hs.map((h) => <td key={h.holeNumber}>{h.par || ""}</td>)}<td>{sum(hs, "par") || ""}</td></tr>
              {yards > 0 && <tr><th scope="row">Yards</th>{hs.map((h) => <td key={h.holeNumber}>{h.yardage || ""}</td>)}<td>{sum(hs, "yardage").toLocaleString("en-US")}</td></tr>}
              {ranks && <tr className={css.rank}><th scope="row">Index</th>{hs.map((h) => <td key={h.holeNumber}>{h.handicapRank || ""}</td>)}<td /></tr>}
            </tbody>
          </table>
        ))}</div>
        <dl className={css.sum}><div><dt>Par</dt><dd>{sum(holes, "par")}</dd></div>{yards > 0 && <div><dt>Yards from the back tees</dt><dd>{yards.toLocaleString("en-US")}</dd></div>}</dl>
      </> : <p className={css.note}>We don&apos;t have the scorecard for this one yet.</p>}
      {tees.length > 0 && <div className={css.tees}><h3>Pick your tees</h3><ul>{tees.map((t) => (
        <li key={t.label}><i style={{ background: t.swatch }} aria-hidden="true" /><b>{t.label}</b><span>{[t.rating != null && `Rating ${t.rating.toFixed(1)}`, t.slope != null && `Slope ${t.slope}`].filter(Boolean).join(", ")}</span></li>
      ))}</ul></div>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo && <div className={css.tees}><h3>The real card</h3><img className={css.photo} src={photo} alt={`${name} scorecard`} /></div>}
      <div className={css.foot}>
        <button type="button" onClick={onEdit}><Pencil size={18} aria-hidden="true" />{holes.length ? "Fix a number" : "Fill it in"}</button>
        {!photo && <button type="button" onClick={onPhoto}>Add a photo of the card</button>}
      </div>
    </Sheet>
  );
}

export type BookHole = { n: number; par: number | null; yards: number | null; about: string; notes: [string | null, string][] };

export function CaddieBookSheet({ name, holes, onClose }: { name: string; holes: BookHole[]; onClose: () => void }) {
  return (
    <Sheet title="Caddie book" sub={`${name}. What to know before you hit it.`} onClose={onClose}>
      <ol className={css.book}>{holes.map((h) => (
        <li key={h.n}><b>{h.n}</b><div>
          <h3>{[h.par && `Par ${h.par}`, h.yards && `${h.yards} yards`].filter(Boolean).join(", ") || `Hole ${h.n}`}</h3>
          {h.about && <p>{h.about}</p>}
          {h.notes.map(([label, text]) => <p key={label ?? text}>{label && <strong>{label}: </strong>}{text}</p>)}
        </div></li>
      ))}</ol>
    </Sheet>
  );
}
