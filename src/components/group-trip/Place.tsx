import Link from "next/link";
import { ATLAS } from "@/lib/group-trip/atlas";
import { PLACE_PHOTOS } from "@/lib/group-trip/placePhotos";
import css from "./groupTrip.module.css";

const flagUrl = (f: string) => `/atlas/flags/${f}.svg`;

/** The country or state in outline, with a pin where the trip is. `fill` paints the flag inside it. */
export function Outline({ slug, fill }: { slug: string; fill?: boolean }) {
  const a = ATLAS[slug];
  if (!a) return null;
  const [file, w, h, x, y, flag] = a, mask = `url(/atlas/${file}.svg)`;
  return (
    <span className={css.outline} data-fill={fill} style={{ aspectRatio: `${w}/${h}` }} aria-hidden="true">
      <i style={{ maskImage: mask, WebkitMaskImage: mask, ...(fill && flag ? { background: `url(${flagUrl(flag)}) center/100% 100% no-repeat` } : {}) }} />
      <b style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` }} />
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

/** For places we don't have a photo of yet. */
export function Poster({ slug }: { slug: string }) {
  return <div className={css.poster} aria-hidden="true"><Outline slug={slug} fill /></div>;
}

/** The people who took the photos want their name on them. */
export function PhotoCredit({ slug }: { slug: string }) {
  const p = PLACE_PHOTOS[slug];
  return p ? <Link className={css.photoCredit} href={`/plan/photos#${slug}`}>Photo by {p.by}</Link> : null;
}
