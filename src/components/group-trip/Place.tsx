import Link from "next/link";
import { ATLAS } from "@/lib/group-trip/atlas";
import { COURSE_LOGOS } from "@/lib/group-trip/courseLogos";
import { PLACE_PHOTOS } from "@/lib/group-trip/placePhotos";
import type { TripCourse } from "@/lib/group-trip/types";
import css from "./groupTrip.module.css";

const flagUrl = (f: string) => `/atlas/flags/${f}.svg`;

/** The country or state in outline, with a pin where the trip is. */
export function Outline({ slug }: { slug: string }) {
  const a = ATLAS[slug];
  if (!a) return null;
  const [file, w, h, x, y] = a, mask = `url(/atlas/${file}.svg)`;
  return (
    <span className={css.outline} style={{ aspectRatio: `${w}/${h}` }} aria-hidden="true">
      <i style={{ maskImage: mask, WebkitMaskImage: mask }} />
      <b style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` }} />
    </span>
  );
}

/** The best-known course on the trip that we have a logo for. */
export function topLogo(courses: TripCourse[]) {
  const c = courses.filter((x) => x.id in COURSE_LOGOS).sort((x, y) => (x.rank ?? 999) - (y.rank ?? 999) || (y.stars ?? 0) - (x.stars ?? 0) || y.fee - x.fee)[0];
  return c ? { src: `/trips/logos/${c.id}.webp`, name: c.name, bg: COURSE_LOGOS[c.id] || "#fff" } : null;
}

/** In the corner of a trip with a photo: the flag abroad, the best-known course's logo at home. */
export function Badge({ slug, courses }: { slug: string; courses: TripCourse[] }) {
  const a = ATLAS[slug], home = a?.[0].startsWith("us-"), logo = home ? topLogo(courses) : null;
  // eslint-disable-next-line @next/next/no-img-element
  if (logo) return <span className={css.badge} style={{ background: logo.bg }}><img src={logo.src} alt={`${logo.name} logo`} loading="lazy" /></span>;
  // eslint-disable-next-line @next/next/no-img-element
  return a?.[5] ? <span className={css.badge} data-flag="true"><img src={flagUrl(a[5])} alt={`Flag of ${a[6]}`} loading="lazy" /></span> : null;
}

/** "Scotland" with its flag. US trips and Northern Ireland get the name alone. */
export function PlaceChip({ slug }: { slug: string }) {
  const a = ATLAS[slug];
  if (!a) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <span className={css.placeChip}>{a[5] && <img src={flagUrl(a[5])} alt="" width={32} height={24} />}{a[6]}</span>;
}

/** For places we don't have a photo of yet: the whole flag abroad, a course logo at home, or the outline. */
export function Poster({ slug, courses = [] }: { slug: string; courses?: TripCourse[] }) {
  const a = ATLAS[slug], logo = a?.[0].startsWith("us-") ? topLogo(courses) : null;
  if (a?.[5]) return <div className={css.poster} data-flag="true" aria-hidden="true"><i style={{ backgroundImage: `url(${flagUrl(a[5])})` }} /><span className={css.where}><Outline slug={slug} /></span></div>;
  return (
    <div className={css.poster} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <><span className={css.bigLogo} style={{ background: logo.bg }}><img src={logo.src} alt="" /></span><span className={css.where}><Outline slug={slug} /></span></> : <Outline slug={slug} />}
    </div>
  );
}

/** The people who took the photos want their name on them. */
export function PhotoCredit({ slug }: { slug: string }) {
  const p = PLACE_PHOTOS[slug];
  return p ? <Link className={css.photoCredit} href={`/plan/photos#${slug}`}>Photo by {p.by}</Link> : null;
}
