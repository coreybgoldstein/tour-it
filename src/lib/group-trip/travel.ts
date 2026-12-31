import { AIRPORTS } from "./airports";
import type { TravelLeg } from "./types";

export function miles(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = Math.PI / 180;
  const cos = Math.sin(aLat * r) * Math.sin(bLat * r) + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.cos((aLng - bLng) * r);
  return 3959 * Math.acos(Math.min(1, Math.max(-1, cos)));
}

/** Used when we don't know where someone is coming from. */
export const UNKNOWN_TRAVEL = 350;

/**
 * Distance-based guess at getting one golfer there and back. Placeholder
 * until live fares are wired in, so every price built on it is a ballpark.
 */
export function travel(home: string | null | undefined, destAirport: string, airportMin: number): TravelLeg {
  const a = home ? AIRPORTS[home] : undefined;
  const b = AIRPORTS[destAirport];
  if (!a || !b) return { how: "unknown", cost: UNKNOWN_TRAVEL, hours: 0 };
  const m = miles(a[0], a[1], b[0], b[1]);
  // You can't drive between islands.
  const water = b[1] < -154 && home !== destAirport;
  if (m < 230 && !water) return { how: "drive", cost: m * 1.2 * 2 * 0.2, hours: (m * 1.2) / 58 + airportMin / 120 };
  const small = b[2] || a[2];
  return { how: "fly", cost: Math.min(950, 135 + m * 0.115 + (small ? 110 : 0)), hours: m / 470 + 0.6 + (small ? 1.8 : 0) };
}
