// Ties a course page to the trips we can build around it.
import { DESTINATIONS } from "./allDestinations";
import { regionOf } from "./engine";
import { miles } from "./places";

export type NearTrip = {
  /** What we call this course when planning. null when we don't build trips with it. */ play: string | null;
  /** The setup answer that covers it. */ where: string | null;
  area: { slug: string; name: string; miles: number };
  /** Other courses on the same trips. `page` is false for ones without a course page. */
  others: { id: string; name: string; fee: number; rough: boolean; page: boolean }[];
};

/** The trip area a course is in, or the closest one you'd reasonably drive to. */
export function nearTrip(id: string, lat: number | null, lng: number | null): NearTrip | null {
  const home = DESTINATIONS.find((d) => d.courses.some((c) => c.id === id)), me = home?.courses.find((c) => c.id === id);
  const at = me ?? (lat != null && lng != null ? { lat, lng } : null);
  if (!at) return null;
  const from = (c: { lat: number; lng: number }) => miles(at.lat, at.lng, c.lat, c.lng);
  const d = home ?? DESTINATIONS.map((x) => ({ x, m: Math.min(...x.courses.map(from)) })).filter((x) => x.m < 75).sort((a, b) => a.m - b.m)[0]?.x;
  if (!d) return null;
  const best = d.courses.filter((c) => c.id !== id).sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || (a.rank ?? 999) - (b.rank ?? 999)).slice(0, 5);
  return {
    play: me?.name ?? null, where: regionOf(d), area: { slug: d.slug, name: d.name, miles: home ? 0 : Math.round(Math.min(...d.courses.map(from))) },
    others: best.map((c) => ({ id: c.id, name: c.name, fee: c.fee, rough: !!c.rough, page: !c.id.startsWith("w:") })),
  };
}
