import { AIRPORTS } from "./airports";
import { WORLD_AIRPORTS } from "./worldAirports";
import { miles, place } from "./places";
import { near25 } from "./format";
import type { TravelLeg } from "./types";

export { miles };

/** Used when we don't know where someone is coming from. */
export const UNKNOWN_TRAVEL = 350;

/** Rough round trips: about $420 New York to Punta Cana, about $790 New York to Edinburgh. */
function overseas(from: string[], to: readonly [number, number, 0 | 1, string]): TravelLeg {
  return from.map((code): TravelLeg => {
    const a = AIRPORTS[code], air = miles(a[0], a[1], to[0], to[1]), ocean = to[1] > -30, small = to[2] || a[2];
    return { how: "fly", cost: near25(Math.min(1500, (ocean ? 300 + air * 0.15 : 170 + air * 0.16) + (small ? 110 : 0))), hours: air / 500 + 0.6 + (small ? 1.8 : 0) };
  }).reduce((x, y) => (y.cost < x.cost ? y : x));
}

/**
 * Distance-based guess at getting one golfer there and back. Placeholder
 * until live fares are wired in, so every price built on it is a ballpark.
 * From a city, it takes the cheapest of the airports nearby.
 */
export function travel(home: string | null | undefined, destAirport: string, airportMin: number): TravelLeg {
  const a = place(home);
  const far = WORLD_AIRPORTS[destAirport];
  if (a && far) return overseas(a.airports, far);
  const b = AIRPORTS[destAirport];
  if (!a || !b) return { how: "unknown", cost: UNKNOWN_TRAVEL, hours: 0 };
  const m = miles(a.lat, a.lng, b[0], b[1]);
  // You can't drive between islands.
  const water = b[1] < -154 && a.airports[0] !== destAirport;
  if (m < 230 && !water) return { how: "drive", cost: near25(m * 1.2 * 2 * 0.2), hours: (m * 1.2) / 58 + airportMin / 120 };
  return a.airports.map((code): TravelLeg => {
    const from = AIRPORTS[code], air = miles(from[0], from[1], b[0], b[1]), small = b[2] || from[2];
    return { how: "fly", cost: near25(Math.min(950, 135 + air * 0.115 + (small ? 110 : 0))), hours: air / 470 + 0.6 + (small ? 1.8 : 0) };
  }).reduce((x, y) => (y.cost < x.cost ? y : x));
}
