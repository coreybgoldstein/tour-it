import { AIRPORTS } from "./airports";
import { miles, place } from "./places";
import { near25 } from "./format";
import type { TravelLeg } from "./types";

export { miles };

/** Used when we don't know where someone is coming from. */
export const UNKNOWN_TRAVEL = 350;

/**
 * Distance-based guess at getting one golfer there and back. Placeholder
 * until live fares are wired in, so every price built on it is a ballpark.
 * From a city, it takes the cheapest of the airports nearby.
 */
export function travel(home: string | null | undefined, destAirport: string, airportMin: number): TravelLeg {
  const a = place(home);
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
