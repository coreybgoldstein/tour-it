"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronRight, Plus } from "lucide-react";
import { homePath, inApp } from "@/lib/homePath";
import { day } from "@/lib/group-trip/format";
import type { MyTrip } from "@/lib/group-trip/types";
import { fontVars } from "./fonts";
import css from "./groupTrip.module.css";

/** The app has no browser around it, so without this there's no way out of the page. */
export function Back({ onBack, appOnly }: { /** When a step inside the page comes first. */ onBack?: () => void; /** Golfers who tapped a link in a browser already have one. */ appOnly?: boolean }) {
  const router = useRouter(), [show, setShow] = useState(!appOnly);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- only the browser knows if this is the app
  useEffect(() => { if (appOnly && inApp()) setShow(true); }, [appOnly]);
  if (!show) return null;
  return <button type="button" className={css.back} aria-label="Go back" onClick={() => (onBack ? onBack() : window.history.length > 1 ? router.back() : router.push(homePath()))}><ArrowLeft size={24} strokeWidth={2.4} aria-hidden="true" /></button>;
}

/** Where a trip stands, in a few words. */
export const STAGE = { replies: "Waiting on replies", setup: "Not sent to the group yet", vote: "Voting", locked: "Confirmed" };
const about = (t: MyTrip) => [t.stage && STAGE[t.stage], t.made && `started ${day(t.made, { month: "short", day: "numeric" })}`].filter(Boolean).join(", ");

/** One button for every trip they have, however many that is. */
export function MyTrips({ trips, here, onGo }: { trips: MyTrip[]; here?: string; onGo: (href: string) => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const from = btn.current;
    box.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("keydown", esc); from?.focus(); };
  }, [open]);
  const go = (href: string) => (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setOpen(false); onGo(href); };
  return (
    <>
      <button ref={btn} type="button" className={css.myTrips} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Your trips<ChevronDown size={20} strokeWidth={2.4} aria-hidden="true" /></button>
      {open && <>
        <div className="tourit-sheet-backdrop" onClick={() => setOpen(false)} />
        <div ref={box} tabIndex={-1} className="tourit-sheet tourit-sheet--auto" style={{ outline: "none" }} role="dialog" aria-modal="true" aria-label="Your trips">
          <div className={`${css.sheet} ${fontVars}`} style={{ width: "100%" }}>
            <div className="tourit-sheet-grip" style={{ margin: "0 auto" }} />
            <h2 className={css.sheetTitle}>Your trips</h2>
            <ul className={css.tripList}>
              {trips.map((t) => <li key={t.slug}><Link href={`/plan/${t.slug}`} aria-current={t.slug === here ? "page" : undefined} onClick={go(`/plan/${t.slug}`)}><span><b>{t.name}</b>{about(t) && <small>{about(t)}</small>}</span>{t.slug === here ? <em>Open now</em> : <ChevronRight size={22} aria-hidden="true" />}</Link></li>)}
            </ul>
            {here && <Link href="/plan" className={css.btn} style={{ textDecoration: "none" }} onClick={go("/plan")}><Plus size={20} strokeWidth={2.4} aria-hidden="true" />Start a new trip</Link>}
            <button type="button" className={css.ghost} onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      </>}
    </>
  );
}
