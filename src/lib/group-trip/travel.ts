import { AIRPORTS } from "./airports";
import { WORLD_AIRPORTS } from "./worldAirports";
import { homeAirport, miles, place } from "./places";
import { near25 } from "./format";
import type { TravelLeg } from "./types";

export { miles };

/** Used when we don't know where someone is coming from. */
export const UNKNOWN_TRAVEL = 350;

type Port = { lat: number; lng: number; small: boolean };
/** Any airport we know, home or away. */
function port(code: string): Port | null {
  const a = AIRPORTS[code], w = WORLD_AIRPORTS[code], h = a || w ? null : homeAirport(code), x = a ?? w;
  return x ? { lat: x[0], lng: x[1], small: !!x[2] } : h;
}

/** Roughly which piece of land a spot is on, so nobody gets told to drive across the sea. */
function land(lat: number, lng: number) {
  if (lng < -50) return lng < -154 ? "hawaii" : lat < 28 && lng > -79.9 ? `island ${Math.round(lng)}` : lat < 24 && lng > -86 ? "south" : "americas";
  if (lat > 51.3 && lat < 55.5 && lng > -10.8 && lng < -5.4) return "ireland";
  if (lat > 49.8 && lat < 59 && lng > -7.6 && lng < 1.9 && !(lat < 51 && lng > 1.5)) return "britain";
  if (lat < 30.5 && lng < -12) return `canaries ${Math.round(lng)}`;
  if (lat > 38.5 && lat < 40.2 && lng > 1 && lng < 4.5) return "balearics";
  if (lat > 63 && lng < -12) return "iceland";
  if (lat < 36 && lng < 12) return "north africa";
  if (lat > 35.9 && lng > -10 && lng < 30) return "europe";
  return `${Math.round(lat / 12)},${Math.round(lng / 12)}`;
}

/** Rough round trips: about $420 New York to Punta Cana, about $790 New York to Edinburgh, about $150 London to Faro. */
function fly(a: Port, b: Port, home: string): TravelLeg {
  const air = miles(a.lat, a.lng, b.lat, b.lng), small = a.small || b.small;
  const usOnly = home === "US" && b.lng < -66 && b.lat > 24 && b.lat < 50; // both ends in the US, or close to it
  const ocean = a.lng < -30 !== b.lng < -30, short = !ocean && a.lng > -30 && air < 2600;
  const cost = usOnly ? Math.min(950, 135 + air * 0.115 + (small ? 110 : 0))
    : short ? 70 + air * 0.1 + (small ? 60 : 0)
      : Math.min(air > 6000 ? 2200 : 1500, (ocean || air > 4000 ? 300 + air * 0.15 : 170 + air * 0.16) + (small ? 110 : 0));
  return { how: "fly", cost: near25(cost), hours: air / (usOnly ? 470 : 500) + 0.6 + (small ? (short ? 1.2 : 1.8) : 0) };
}

/**
 * Distance-based guess at getting one golfer there and back. Placeholder
 * until live fares are wired in, so every price built on it is a ballpark.
 * From a city, it takes the cheapest of the airports nearby.
 */
export function travel(home: string | null | undefined, destAirport: string, airportMin: number): TravelLeg {
  const a = place(home), b = port(destAirport);
  if (!a || !b) return { how: "unknown", cost: UNKNOWN_TRAVEL, hours: 0 };
  const m = miles(a.lat, a.lng, b.lat, b.lng), wind = b.lng > -30 ? 1.3 : 1.2;
  if (m < 230 && land(a.lat, a.lng) === land(b.lat, b.lng) && !(b.lng < -154 && a.airports[0] !== destAirport))
    return { how: "drive", cost: near25(m * wind * 2 * 0.2), hours: (m * wind) / (b.lng > -30 ? 50 : 58) + airportMin / 120 };
  return a.airports.map((code) => port(code)).filter((x): x is Port => !!x).map((x) => fly(x, b, a.country)).reduce((x, y) => (y.cost < x.cost ? y : x));
}
