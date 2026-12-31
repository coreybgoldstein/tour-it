import { US_AIRPORTS, airportByCode } from "@/data/airports";
import { US_CITIES } from "@/data/us-cities";
import { AIRPORTS } from "./airports";

// Where a golfer is coming from. Saved in `homeAirport` as a city ("New York
// City, NY") or, for anyone picky, one airport ("JFK"). A city covers every
// main airport near it.
export type Place = { value: string; name: string; lat: number; lng: number; x: number; y: number; /** Best first. */ airports: string[]; city: boolean };

/** Big and mid-size airports, the ones worth an hour's drive. */
const HUBS = new Set("ATL AUS BDL BNA BOS BUF BUR BWI CLE CLT CMH CVG DAL DCA DEN DFW DTW EWR FLL HNL HOU IAD IAH IND JAX JFK LAS LAX LGA MCI MCO MDW MEM MIA MKE MSP MSY OAK OKC OMA ONT ORD PBI PDX PHL PHX PIT RDU RIC RSW SAN SAT SEA SFO SJC SLC SMF SNA STL TPA".split(" "));

const rad = Math.PI / 180;
export function miles(aLat: number, aLng: number, bLat: number, bLng: number) {
  const cos = Math.sin(aLat * rad) * Math.sin(bLat * rad) + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.cos((aLng - bLng) * rad);
  return 3959 * Math.acos(Math.min(1, Math.max(-1, cos)));
}

/** Where a spot lands on the map, or the nearest edge when it's off it. */
export const mapSpot = (lat: number, lng: number): [number, number] => {
  const [x, y] = onMap(lat, lng);
  return [Math.min(858, Math.max(92, x)), Math.min(538, Math.max(48, y))];
};

/** Same projection as public/group-trip-map.svg (Albers, lower 48). */
function onMap(lat: number, lng: number): [number, number] {
  const n = 0.602837, p = Math.sqrt(1.351221 - 2 * n * Math.sin(lat * rad)) / n, t = n * (lng + 96) * rad;
  return [Math.round(1040.187 * p * Math.sin(t) + 480.02), Math.round(1039.737 * p * Math.cos(t) - 1055.04)];
}

type City = { name: string; state: string; lat: number; lng: number; key: string };
const plain = (s: string) => s.toLowerCase().replace(/[.']/g, "").replace(/^saint /, "st ").replace(/\s+/g, " ").trim();
let list: City[] | null = null, byValue: Map<string, City> | null = null;
function cities() {
  if (!list) {
    list = US_CITIES.split("\n").map((r) => { const [name, state, lat, lng] = r.split("|"); return { name, state, lat: +lat, lng: +lng, key: plain(`${name}, ${state}`) }; });
    byValue = new Map(list.map((c) => [`${c.name}, ${c.state}`, c]));
  }
  return list;
}

/** Main airports within about an hour, plus the local one when it's much closer. */
function airportsNear(lat: number, lng: number) {
  const all = Object.entries(AIRPORTS).map(([code, a]) => ({ code, d: miles(lat, lng, a[0], a[1]) })).sort((a, b) => a.d - b.d);
  const hubs = all.filter((a) => HUBS.has(a.code) && a.d < 60).slice(0, 3);
  const near = all.filter((a) => a.code !== "SFB" && a.code !== "SUS")[0];
  if (!hubs.length) return all.slice(0, all[1].d < all[0].d + 45 ? 2 : 1).map((a) => a.code);
  return (near.d < hubs[0].d - 20 ? [near, ...hubs] : hubs).map((a) => a.code);
}

const known = new Map<string, Place>();
export function place(value: string | null | undefined): Place | null {
  if (!value) return null;
  const hit = known.get(value);
  if (hit) return hit;
  let p: Place | null = null;
  if (Object.hasOwn(AIRPORTS, value)) {
    const a = AIRPORTS[value];
    p = { value, name: value, lat: a[0], lng: a[1], x: a[3], y: a[4], airports: [value], city: false };
  } else {
    cities();
    const c = byValue!.get(value);
    if (c) {
      const airports = airportsNear(c.lat, c.lng), a = AIRPORTS[airports[0]];
      // Alaska and Hawaii sit in their own corner of the map.
      const [x, y] = c.lng < -130 ? [a[3], a[4]] : onMap(c.lat, c.lng);
      p = { value, name: c.name, lat: c.lat, lng: c.lng, x, y, airports, city: true };
    }
  }
  if (p) known.set(value, p);
  return p;
}

const or = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`);
export const airportsOf = (p: Place) => or(p.airports);
/** What shows in the box once it's picked. */
export function placeLabel(value: string | null) {
  const p = place(value);
  if (!p) return "";
  return p.city ? p.value : `${p.value}, ${airportByCode(p.value)?.city ?? AIRPORTS[p.value][5]}`;
}

const NICK: Record<string, string> = {
  nyc: "New York City, NY", ny: "New York City, NY", "new york": "New York City, NY", la: "Los Angeles, CA", dc: "Washington, DC", sf: "San Francisco, CA", philly: "Philadelphia, PA",
  vegas: "Las Vegas, NV", nola: "New Orleans, LA", slc: "Salt Lake City, UT", okc: "Oklahoma City, OK", stl: "St. Louis, MO", kc: "Kansas City, MO", chi: "Chicago, IL", indy: "Indianapolis, IN",
  "long island": "Hempstead, NY", "twin cities": "Minneapolis, MN", jax: "Jacksonville, FL", "ft lauderdale": "Fort Lauderdale, FL",
};

export type Found = { value: string; title: string; note: string; city: boolean };
const cityRow = (value: string): Found => ({ value, title: value, note: airportsOf(place(value)!), city: true });

/** Cities first, biggest first, then single airports. */
export function searchPlaces(typed: string, limit = 8): Found[] {
  const q = plain(typed);
  if (!q) return [];
  const all = cities();
  const nick = NICK[q] && byValue!.has(NICK[q]) ? [NICK[q]] : [];
  const starts = q.length > 1 ? all.filter((c) => c.key.startsWith(q)) : [];
  const inside = q.length > 2 ? all.filter((c) => !c.key.startsWith(q) && c.key.includes(` ${q}`)) : [];
  const towns = [...new Set([...nick, ...[...starts, ...inside].map((c) => `${c.name}, ${c.state}`)])].slice(0, 6).map(cityRow);
  const ports = US_AIRPORTS.filter((a) => Object.hasOwn(AIRPORTS, a.code) && (a.code.toLowerCase() === q || (q.length > 2 && plain(`${a.name} ${a.city}`).includes(q))))
    .map((a): Found => ({ value: a.code, title: a.code, note: `${a.name} only`, city: false }));
  const exact = ports.filter((p) => p.value.toLowerCase() === q);
  return [...exact, ...towns, ...ports.filter((p) => !exact.includes(p))].slice(0, limit);
}

/** For someone who types it all and never taps the list. */
export function exactPlace(typed: string): string | null {
  const q = plain(typed);
  if (!q) return null;
  if (Object.hasOwn(AIRPORTS, q.toUpperCase())) return q.toUpperCase();
  const all = cities();
  if (NICK[q] && byValue!.has(NICK[q])) return NICK[q];
  const c = all.find((x) => x.key === q || plain(x.name) === q);
  return c ? `${c.name}, ${c.state}` : null;
}
