import Link from "next/link";
import { ATLAS } from "@/lib/group-trip/atlas";
import { COURSE_LOGOS } from "@/lib/group-trip/courseLogos";
import { PLACE_PHOTOS } from "@/lib/group-trip/placePhotos";
import type { TripCourse } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

const flagUrl = (f: string) => `/atlas/flags/${f}.svg`;

/** Flags whose stripes or cross need the whole width to read. The rest fill the shape without stretching. */
const WHOLE = new Set(["ie", "fr", "it", "gb-sct", "pt", "mx"]);

/** The country or state in outline, with a pin where the trip is. Abroad it's filled with the flag. */
export function Outline({ slug, plain }: { slug: string; /** White, whatever the country. */ plain?: boolean }) {
  const a = ATLAS[slug];
  if (!a) return null;
  const [file, w, h, x, y, flag] = a, mask = `url(/atlas/${file}.svg)`, paint = flag && !plain;
  return (
    <span className={css.outline} data-flag={!!paint} style={{ aspectRatio: `${w}/${h}`, "--r": w / h } as React.CSSProperties} aria-hidden="true">
      <i style={{ maskImage: mask, WebkitMaskImage: mask, ...(paint ? { background: `url(${flagUrl(flag)}) center/${WHOLE.has(flag) ? "100% 100%" : "cover"} no-repeat` } : {}) }} />
      <b style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` }} />
    </span>
  );
}

/** The best-known course on the trip that we have a logo for. */
export function topLogo(courses: TripCourse[]) {
  const c = courses.filter((x) => x.id in COURSE_LOGOS).sort((x, y) => (x.rank ?? 999) - (y.rank ?? 999) || (y.stars ?? 0) - (x.stars ?? 0) || y.fee - x.fee)[0];
  return c ? { src: `/trips/logos/${c.id}.webp`, name: c.name, bg: COURSE_LOGOS[c.id] || "#fff" } : null;
}

/** Top right of every trip: the country filled with its flag abroad, the best-known course's logo at home, or the state. */
export function Emblem({ slug, courses = [] }: { slug: string; courses?: TripCourse[] }) {
  const logo = ATLAS[slug]?.[0].startsWith("us-") ? topLogo(courses) : null;
  return (
    <span className={css.emblem}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <span className={css.badge} style={{ background: logo.bg }}><img src={logo.src} alt={`${logo.name} logo`} loading="lazy" /></span> : <Outline slug={slug} />}
    </span>
  );
}

/** "Scotland" with its flag. US trips and Northern Ireland get the name alone. */
export function PlaceChip({ slug }: { slug: string }) {
  const a = ATLAS[slug];
  if (!a) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <span className={css.placeChip}>{a[5] && <img src={flagUrl(a[5])} alt="" width={32} height={24} />}{a[6]}</span>;
}

/** For places we don't have a photo of yet: our green, and the same emblem every trip gets, only bigger. */
export function Poster({ slug, courses }: { slug: string; courses?: TripCourse[] }) {
  return <div className={css.poster} aria-hidden="true"><Emblem slug={slug} courses={courses} /></div>;
}

/** The people who took the photos want their name on them. */
export function PhotoCredit({ slug }: { slug: string }) {
  const p = PLACE_PHOTOS[slug];
  return p ? <Link className={css.photoCredit} href={`/plan/photos#${slug}`}>Photo by {p.by}</Link> : null;
}
