// Trip ideas are places we've already mapped out. Each one is a head start on a
// group trip: tap it and the planner opens built around its best course.
import { DESTINATIONS } from "./allDestinations";
import type { Answers, Destination } from "./types";

export const ideaPlace = (slug: string): Destination | null => DESTINATIONS.find((d) => d.slug === slug) ?? null;
const best = (d: Destination) => [...d.courses].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999))[0];

/** What the planner starts with. Same shape as the places on the front page. */
export function ideaStart(slug: string | null): { trip: string; answers: Answers } | null {
  const d = slug ? ideaPlace(slug) : null, c = d && best(d);
  return d && c ? { trip: `${d.name.replace(/^The /, "").replace(/ (Experience|Marathon|Pilgrimage|Stretch|Sampler|Loop|Rotation|Run|Classic|Warm-Up)$/, "")} trip`, answers: { mustPlay: c.name } } : null;
}
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const seasonText = ([a, b]: number[]) => (a === 1 && b === 12 ? "Good all year" : `Best ${MON[a - 1]} to ${MON[b - 1]}`);
