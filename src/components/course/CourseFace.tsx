"use client";

// The top of every course page, in the same look as the trip planner. It only
// shows things and calls back. All the data, sheets and the full screen clip
// player live in the page itself.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Bookmark, Camera, ChevronLeft, CirclePlay, ClipboardList, Globe, MapPin, Menu, NotebookText, Phone, Play, Plus, Send } from "lucide-react";
import { cdnImage } from "@/lib/cdnImage";
import { usd } from "@/lib/group-trip/format";
import type { NearTrip } from "@/lib/group-trip/near";
import css from "./course.module.css";

export type FaceCourse = {
  id: string; name: string; city: string; state: string; zipCode: string | null; courseType: "PUBLIC" | "PRIVATE" | "SEMI_PRIVATE" | null; yearEstablished: number | null; holeCount: number;
  coverImageUrl: string | null; logoUrl: string | null; isClaimed: boolean; websiteUrl?: string | null; phone?: string | null; latitude?: number | null; longitude?: number | null; nationalRank?: number | null;
};
export type FaceHole = { n: number; par: number | null; yards: number | null; image: string | null; clips: number };

const KIND = { PUBLIC: "Public", SEMI_PRIVATE: "Semi-private", PRIVATE: "Private" };
/** Only real web addresses become links. */
const site = (u?: string | null) => { try { const x = new URL(/^https?:/i.test(u ?? "") ? u! : `https://${u}`); return u && /^https?:$/.test(x.protocol) && x.hostname.includes(".") ? x : null; } catch { return null; } };

export function CourseFace({ course: c, cover, about, designer, holes, slope, holesKnown, caddieHoles, series, more, official, badge, back, saved, shared, manager, missing, on }: {
  course: FaceCourse; cover: string | null; about: string | null; designer?: string; holes: FaceHole[]; slope: number | null;
  /** False when we have nothing to put on a scorecard yet. */ holesKnown: boolean; caddieHoles: number; series: number;
  /** Course-wide and multi-hole clips. */ more: { id: string; image: string; label: string }[];
  official: ReactNode; /** A tournament that's on right now. */ badge: string | null; back: { label: string; go: () => void } | null; saved: boolean; shared: boolean; manager: boolean; missing: string[];
  on: { hole: (n: number) => void; clip: (id: string) => void; series: () => void; scorecard: () => void; caddie: () => void; save: () => void; share: () => void; logo: () => void; contribute: () => void; upload: () => void; manage: () => void; round: () => void; loadMore: (() => void) | null; loading: boolean };
}) {
  const [trip, setTrip] = useState<NearTrip | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/group-trips/near?id=${encodeURIComponent(c.id)}${c.latitude != null && c.longitude != null ? `&lat=${c.latitude}&lng=${c.longitude}` : ""}`).then((r) => r.json()).then((r) => { if (live) setTrip(r.trip ?? null); }).catch(() => {});
    return () => { live = false; };
  }, [c.id, c.latitude, c.longitude]);

  const web = site(c.websiteUrl), where = [c.city, c.state].filter((s) => s?.trim()).join(", "), map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([c.name, where, c.zipCode].filter(Boolean).join(", "))}`;
  const par = holes.reduce((s, h) => s + (h.par ?? 0), 0), yards = holes.reduce((s, h) => s + (h.yards ?? 0), 0), clips = holes.reduce((s, h) => s + h.clips, 0);
  const facts = ([["Par", par || null], ["Yards", yards ? yards.toLocaleString("en-US") : null], ["Slope", slope], ["Opened", c.yearEstablished], ["National rank", c.nationalRank ? `No. ${c.nationalRank}` : null]] as const).filter(([, v]) => v);
  const nines = c.holeCount === 9 ? [["The nine", holes.slice(0, 9)] as const] : [["Front nine", holes.slice(0, 9)] as const, ["Back nine", holes.slice(9, 18)] as const];
  const planUrl = `/plan${trip ? `?${new URLSearchParams({ ...(trip.play ? { play: trip.play } : {}), ...(trip.where ? { where: trip.where } : {}) })}` : ""}`;

  return (
    <div className={css.face}>
      <header className={css.hero} data-plain={!cover}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {cover && <img className={css.cover} src={cdnImage(cover)} alt={`${c.name} golf course`} />}
        {back && <button type="button" className={css.back} onClick={back.go}><ChevronLeft size={20} strokeWidth={2.6} aria-hidden="true" />{back.label}</button>}
        {manager && <button type="button" className={css.manage} onClick={on.manage}><Menu size={20} aria-hidden="true" />Manage</button>}
        <div className={css.heroIn}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {c.logoUrl && <button type="button" className={css.logo} onClick={on.logo} aria-label={`See the ${c.name} logo`}><img src={cdnImage(c.logoUrl)} alt="" /></button>}
          <div>
            {badge && <p className={css.badge}>{badge}</p>}
            <h1>{c.name}</h1>
            <p>{[where, c.courseType && KIND[c.courseType]].filter(Boolean).join(" · ")}{c.isClaimed && <span><BadgeCheck size={19} aria-hidden="true" />Run by the course</span>}</p>
          </div>
        </div>
      </header>

      <div className={css.w}>
        <div className={css.top}>
        <div>
        <div className={css.acts}>
          <button type="button" aria-pressed={saved} onClick={on.save}><Bookmark size={20} fill={saved ? "currentColor" : "none"} aria-hidden="true" />{saved ? "Saved" : "Save"}</button>
          <button type="button" onClick={on.share}><Send size={20} aria-hidden="true" />{shared ? "Link copied" : "Share"}</button>
          <a href={map} target="_blank" rel="noreferrer"><MapPin size={20} aria-hidden="true" />Directions</a>
          {web && <a href={web.href} target="_blank" rel="noreferrer"><Globe size={20} aria-hidden="true" />Website</a>}
          {c.phone && <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}><Phone size={20} aria-hidden="true" />Call</a>}
        </div>

            {facts.length > 0 && <dl className={css.facts}>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            {about ? <p className={css.about}>{about}</p> : <p className={css.about}>We don&apos;t have a write-up on this one yet. <button type="button" className={css.link} onClick={on.contribute}>Know it well? Add one.</button></p>}
            {designer && <p className={css.by}>Designed by {designer}</p>}
            {official && <div className={css.official}>{official}</div>}
          </div>

          <div className={css.side}><aside className={css.trip}>
            <h2>{c.courseType === "PRIVATE" ? "Golf you can play nearby" : "Make a trip of it"}</h2>
            <p>{!trip ? "Tell us who's coming and we'll build four trips for your group to vote on."
              : trip.play ? `It's on our ${trip.area.name} trips. We'll build one around it and your group votes.`
                : c.courseType === "PRIVATE" ? `This is a private club, so you'd need a member. ${trip.area.name} ${trip.area.miles > 5 ? `is about ${Math.round(trip.area.miles / 5) * 5} miles away and` : "is right here and"} has plenty you can book.`
                  : `We build trips around ${trip.area.name}${trip.area.miles > 5 ? `, about ${Math.round(trip.area.miles / 5) * 5} miles away` : ""}.`}</p>
            <Link href={planUrl} className={css.go}>{trip && !trip.play ? "Plan a trip near here" : "Plan a trip"}<ArrowRight size={24} strokeWidth={2.6} aria-hidden="true" /></Link>
            <button type="button" className={css.link} onClick={on.round}>Just one round? Set it up</button>
            {trip && trip.others.length > 0 && <>
              <h3>{trip.play ? "Play these too" : "Courses on those trips"}</h3>
              <ul>{trip.others.map((o) => <li key={o.id}>{o.page ? <Link href={`/courses/${o.id}`}>{o.name}</Link> : <span>{o.name}</span>}<b>~{usd(Math.round(o.fee / 25) * 25 || 25)}{o.rough ? "*" : ""}</b></li>)}</ul>
              <small>Ballpark green fees.{trip.others.some((o) => o.rough) ? " A * means we're still looking for a real price." : ""}</small>
            </>}
          </aside></div>
        </div>

        <section>
          <div className={css.head}>
            <h2>Hole by hole</h2>
            <div>
              <button type="button" onClick={on.scorecard}><ClipboardList size={20} aria-hidden="true" />Scorecard</button>
              {caddieHoles > 0 && <button type="button" onClick={on.caddie}><NotebookText size={20} aria-hidden="true" />Caddie book</button>}
              {series > 0 && <button type="button" onClick={on.series}><CirclePlay size={20} aria-hidden="true" />Full playthroughs</button>}
            </div>
          </div>
          {holesKnown || clips > 0
            ? nines.map(([name, hs]) => (
              <div key={name} className={css.nine} data-pics={holes.some((h) => h.image)}>
                <h3>{name}<small>{[hs.some((h) => h.par) && `Par ${hs.reduce((s, h) => s + (h.par ?? 0), 0)}`, hs.some((h) => h.yards) && `${hs.reduce((s, h) => s + (h.yards ?? 0), 0).toLocaleString("en-US")} yards`].filter(Boolean).join(", ")}</small></h3>
                <ol>
                  {hs.map((h) => (
                    <li key={h.n}><button type="button" data-pic={!!h.image} onClick={() => on.hole(h.n)} aria-label={`Hole ${h.n}${h.par ? `, par ${h.par}` : ""}${h.yards ? `, ${h.yards} yards` : ""}${h.clips ? `, ${h.clips} clips` : ""}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {h.image && <img src={cdnImage(h.image)} alt="" loading="lazy" />}
                      <b>{h.n}</b><span>{h.par ? `Par ${h.par}` : ""}<i>{h.yards ?? ""}</i></span>
                      {h.clips > 0 && <em><Play size={13} fill="currentColor" aria-hidden="true" />{h.clips}</em>}
                    </button></li>
                  ))}
                </ol>
              </div>
            ))
            : <p className={css.none}>We don&apos;t have the scorecard for this one yet.</p>}
          {on.loadMore && <button type="button" className={css.ghost} disabled={on.loading} onClick={on.loadMore}>{on.loading ? "Loading" : "Load more clips"}</button>}
        </section>

        {more.length > 0 && <section>
          <h2>More from this course</h2>
          <div className={css.reel}>{more.map((m) => (
            // eslint-disable-next-line @next/next/no-img-element
            <button key={m.id} type="button" onClick={() => on.clip(m.id)}><img src={m.image} alt="" loading="lazy" /><span>{m.label}</span></button>
          ))}</div>
        </section>}

        <section className={css.help}>
          <div><h2>{clips ? "Played here?" : "Be the first to show a hole"}</h2><p>{clips ? "Add a clip and a tip for the next group." : "One clip from the tee tells the next group more than any write-up."}</p></div>
          <div>
            <button type="button" className={css.btn} onClick={on.upload}><Camera size={20} aria-hidden="true" />Add a clip</button>
            <button type="button" className={css.ghost} onClick={on.contribute}><Plus size={20} aria-hidden="true" />{missing.length ? `Add the ${missing.slice(0, 2).join(" and ")}` : "Fix something"}</button>
          </div>
        </section>
      </div>
    </div>
  );
}

/** Holds the page's shape while it loads. */
export function CourseWait() {
  return <div className={css.face} aria-busy="true" aria-label="Loading the course"><div className={css.hero} /><div className={`${css.w} ${css.wait}`}><i style={{ height: 48, width: "70%" }} /><i style={{ height: 120 }} /><i style={{ height: 320 }} /></div></div>;
}
