"use client";

import { BedDouble, ExternalLink, Flag, Plane } from "lucide-react";
import { bookingPlan, type BookLink } from "@/lib/group-trip/booking";
import { DESTINATIONS } from "@/lib/group-trip/allDestinations";
import type { OptionView } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

function Item({ l }: { l: BookLink }) {
  return (
    <a className={css.bookItem} href={l.href} target="_blank" rel={l.paid ? "sponsored noopener noreferrer" : "noopener noreferrer"}>
      <span><b>{l.label}</b><small>{l.note}</small></span><ExternalLink size={18} aria-hidden="true" />
    </a>
  );
}

/** Once a trip is locked in: where to book the house, the tee times and flights. */
export default function Book({ option, crew, home, sites, town, captain, waiting }: {
  option: OptionView; crew: number; home?: string | null; sites: Record<string, string>; town: string | null; captain?: string;
  /** Companies are still pricing this trip. */
  waiting?: boolean;
}) {
  const dest = DESTINATIONS.find((d) => d.slug === option.destSlug) ?? null;
  const plan = bookingPlan({ dest, start: option.start, end: option.end, courses: option.courses, crew, home, sites, town });
  if (!plan.stay.length && !plan.golf.length) return null;
  return (
    <section className={css.book} aria-labelledby="book-it">
      <h2 id="book-it">Book it</h2>
      <p className={css.hint}>{captain ? `${captain} usually books the shared stuff. Check with them before you grab anything.` : waiting ? "Companies are pricing this trip for you, so see their quotes before you pay for anything here." : "Prices on these sites are live. Ours were ballparks."}</p>
      <div className={css.bookGrid}>
        {plan.stay.length > 0 && <div><h4><BedDouble size={18} aria-hidden="true" />Where to stay</h4>{plan.stay.map((l) => <Item key={l.href} l={l} />)}</div>}
        {plan.golf.length > 0 && <div><h4><Flag size={18} aria-hidden="true" />Tee times</h4>{plan.golf.map((l) => <Item key={l.courseId} l={l} />)}</div>}
        {plan.fly && <div><h4><Plane size={18} aria-hidden="true" />Getting there</h4><Item l={plan.fly} /></div>}
      </div>
      {plan.stay.some((l) => l.paid) && <p className={css.fine}>Tour It may earn a commission if you book a place to stay through these links. It doesn&apos;t change your price.</p>}
    </section>
  );
}
