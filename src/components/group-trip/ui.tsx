"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Building2, Plane } from "lucide-react";
import { AIRPORTS } from "@/lib/group-trip/airports";
import { WORLD_AIRPORTS } from "@/lib/group-trip/worldAirports";
import { airportChoices, airportsOf, exactPlace, mapSpot, place, placeLabel, searchPlaces, withAirports, type Found } from "@/lib/group-trip/places";
import { travel } from "@/lib/group-trip/travel";
import { fontVars } from "./fonts";
import css from "./groupTrip.module.css";

/** fetch wrapper that turns our API's { error } into a thrown message. */
export async function api<T>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init?.method ?? "GET", credentials: "same-origin", cache: "no-store",
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
      body: init?.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new Error("No connection. Check your signal and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Try again.");
  return data as T;
}
export const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Try again.");

export function Shell({ children, nav, wide, back, app }: { children: ReactNode; nav?: ReactNode; wide?: boolean; /** A back button, left of the logo. */ back?: ReactNode; /** On a phone, the app's own bar with the menu is already up there. */ app?: boolean }) {
  return (
    <div className={`${css.page} ${fontVars}`}>
      <header className={css.top} data-app={app}><div className={wide ? css.wideHead : css.w}>{back}<Link href="/" className={css.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tour-it-logo-light.png" alt="Tour It" width={119} height={44} /></Link>{nav}</div></header>
      <main className={wide ? undefined : `${css.w} ${css.main}`}>{children}</main>
    </div>
  );
}

/** Type a city, tap it. Every main airport nearby counts. A single airport works too. */
export function PlacePick({ value, onChange, ariaLabel, disabled }: { value: string | null; onChange: (c: string | null) => void; ariaLabel: string; disabled?: boolean }) {
  const [typed, setTyped] = useState<string | null>(null);
  const listId = useId();
  const open = typed !== null;
  const found: Found[] = open ? searchPlaces(typed) : [];
  const choose = (f: Found) => { onChange(f.value); setTyped(null); };
  return (
    <div className={css.pick}>
      <input
        className={css.in} aria-label={ariaLabel} role="combobox" aria-expanded={open && found.length > 0} aria-controls={listId}
        autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="City" disabled={disabled}
        value={open ? typed : placeLabel(value)}
        onFocus={() => setTyped("")}
        onChange={(e) => setTyped(e.target.value)}
        onBlur={() => {
          // A full city name or airport code counts even if he never taps the list.
          const exact = exactPlace(typed ?? "");
          if (exact) onChange(exact);
          setTyped(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && found[0]) { e.preventDefault(); choose(found[0]); e.currentTarget.blur(); }
          if (e.key === "Escape") e.currentTarget.blur();
        }}
      />
      {open && found.length > 0 && (
        <div className={css.list} id={listId} role="listbox">
          {found.map((f) => (
            <button key={f.value} type="button" role="option" aria-selected={f.value === value}
              onMouseDown={(e) => { e.preventDefault(); choose(f); (document.activeElement as HTMLElement | null)?.blur(); }}>
              {f.city ? <Building2 size={18} aria-hidden="true" /> : <Plane size={18} aria-hidden="true" />}<span><b>{f.title}</b><small>{f.note}</small></span>
            </button>
          ))}
        </div>
      )}
      {open && typed.trim().length > 2 && !found.length && <div className={css.list} style={{ padding: 12 }}>No match. Try the nearest bigger city.</div>}
    </div>
  );
}

/** Under a city: which airports we're pricing from, and a tap to change them. */
export function AirportPick({ value, onChange, disabled }: { value: string | null; onChange: (c: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false), p = place(value);
  if (!p || !value) return null;
  const all = open ? airportChoices(value) : [], on = p.airports;
  return (
    <div className={css.ports2}>
      <p>Flying from <b>{airportsOf(p)}</b>{!disabled && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Done" : "Change"}</button>}</p>
      {open && <>
        <div role="group" aria-label="Airports">{all.map((a) => (
          <button key={a.code} type="button" aria-pressed={on.includes(a.code)} disabled={on.length === 1 && on[0] === a.code}
            onClick={() => onChange(withAirports(value, on.includes(a.code) ? on.filter((c) => c !== a.code) : [...on, a.code]))}><b>{a.code}</b><small>{a.city}, {a.miles < 2 ? "right here" : `${a.miles} mi`}</small></button>
        ))}</div>
        <p>Pick every one that works. We price the cheapest.</p>
      </>}
    </div>
  );
}

/** Handicap box that lets you type "+2.1" or "12.4" without fighting you. */
export function HandicapInput({ value, onChange, ariaLabel, disabled }: { value: number | null; onChange: (n: number | null) => void; ariaLabel: string; disabled?: boolean }) {
  const show = (n: number | null) => (n == null ? "" : n < 0 ? `+${-n}` : String(n));
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input className={css.in} aria-label={ariaLabel} placeholder="HCP" maxLength={5} disabled={disabled} value={draft ?? show(value)}
      onFocus={() => setDraft(show(value))}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        const t = e.target.value.replace(/[^0-9.+]/g, "");
        setDraft(t);
        const n = parseFloat(t.replace("+", ""));
        onChange(Number.isFinite(n) ? Math.min(54, n) * (t.startsWith("+") ? -1 : 1) : null);
      }} />
  );
}

export function RouteMap({ destAirport, destName, homes }: { destAirport: string; destName: string; homes: (string | null)[] }) {
  const far = WORLD_AIRPORTS[destAirport];
  // Trips abroad sit at the edge of the map, in the direction they're flying.
  const b = far ? ([far[0], far[1], far[2], ...mapSpot(far[0], far[1])] as const) : AIRPORTS[destAirport];
  if (!b) return null;
  const from = new Map<string, number>();
  homes.forEach((h) => { if (h && place(h)) from.set(h, (from.get(h) ?? 0) + 1); });
  // Put each name on whichever side of its dot is free.
  type Box = [number, number, number, number];
  const taken: Box[] = [[b[3] - 14, b[4] - 14, b[3] + 14, b[4] + 14]];
  const name = (x: number, y: number, text: string) => {
    const w = text.length * 10.5, h = 20;
    const spots: [number, number, "start" | "end"][] = [[x + 11, y - 8, "start"], [x - 11, y - 8, "end"], [x + 11, y + 20, "start"], [x - 11, y + 20, "end"], [x + 12, y + 6, "start"], [x - 12, y + 6, "end"]];
    const box = ([tx, ty, side]: (typeof spots)[number]): Box => (side === "start" ? [tx, ty - h, tx + w, ty + 3] : [tx - w, ty - h, tx, ty + 3]);
    const clash = (s: (typeof spots)[number]) => { const q = box(s); return (q[0] < 72 || q[2] > 878 ? 9 : 0) + taken.filter((t) => q[0] < t[2] && q[2] > t[0] && q[1] < t[3] && q[3] > t[1]).length; };
    const best = spots.reduce((p, s) => (clash(s) < clash(p) ? s : p));
    taken.push(box(best));
    return <text x={best[0]} y={best[1]} textAnchor={best[2]}>{text}</text>;
  };
  const dots = [...from].map(([h, n]) => ({ h, n, p: place(h)! }));
  dots.forEach(({ p }) => taken.push([p.x - 6, p.y - 6, p.x + 6, p.y + 6]));
  return (
    <div className={css.map}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/group-trip-map.svg" alt="" />
      <svg viewBox="70 25 810 535" role="img" aria-label={`Map of how everyone gets to ${destName}`}>
        {dots.map(({ h, n, p }) => {
          const mx = (p.x + b[3]) / 2, my = (p.y + b[4]) / 2 - Math.hypot(p.x - b[3], p.y - b[4]) * 0.22;
          return <path key={h} d={`M${p.x} ${p.y}Q${mx} ${my} ${b[3]} ${b[4]}`} fill="none" stroke="#ffcf33" strokeWidth={1.5 + Math.min(n, 6)} strokeDasharray={travel(h, destAirport, 0).how === "drive" ? "5 6" : undefined} />;
        })}
        {dots.map(({ h, p }) => <circle key={h} cx={p.x} cy={p.y} r={6} fill="#fff" />)}
        <circle cx={b[3]} cy={b[4]} r={11} fill="#4da862" stroke="#fff" strokeWidth={3} />
        {name(b[3], b[4], destAirport)}
        {dots.map(({ h, p }) => <g key={h}>{name(p.x, p.y, p.name)}</g>)}
      </svg>
    </div>
  );
}

/** Bottom sheet confirm. All Tour It popups come up from the bottom. */
export function ConfirmSheet({ title, text, yes, onYes, onClose }: { title: string; text: string; yes: string; onYes: () => void; onClose: () => void }) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    first.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("keydown", esc); back?.focus?.(); };
  }, [onClose]);
  return (
    <>
      <div className="tourit-sheet-backdrop" onClick={onClose} />
      <div className="tourit-sheet tourit-sheet--auto" role="dialog" aria-modal="true" aria-label={title}>
        <div className={`${css.sheet} ${fontVars}`} style={{ width: "100%" }}>
          <div className="tourit-sheet-grip" style={{ margin: "0 auto" }} />
          <h2 className={css.sheetTitle}>{title}</h2>
          <p className={css.sheetText}>{text}</p>
          <button type="button" className={css.btn} onClick={onYes}>{yes}</button>
          <button type="button" ref={first} className={css.ghost} onClick={onClose}>Never mind</button>
        </div>
      </div>
    </>
  );
}

/** Bottom sheet around a form. Scrolls inside itself when it's long. */
export function FormSheet({ title, onSubmit, onClose, children }: { title: string; onSubmit?: () => void; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLFormElement>(null), close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    box.current?.focus(); // not a text box, so the keyboard doesn't cover the sheet
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("keydown", esc); back?.focus?.(); };
  }, []);
  return (
    <>
      <div className="tourit-sheet-backdrop" onClick={onClose} />
      <div className="tourit-sheet tourit-sheet--auto" role="dialog" aria-modal="true" aria-label={title}>
        <form ref={box} tabIndex={-1} className={`${css.sheet} ${css.planSheet} ${fontVars}`} style={{ width: "100%" }} onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>
          <div className="tourit-sheet-grip" style={{ margin: "0 auto" }} />
          <h2 className={css.sheetTitle}>{title}</h2>
          {children}
        </form>
      </div>
    </>
  );
}

export async function copyText(s: string) {
  try { await navigator.clipboard.writeText(s); return true; } catch { return false; }
}
