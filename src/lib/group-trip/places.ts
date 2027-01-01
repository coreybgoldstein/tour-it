import { US_AIRPORTS, airportByCode } from "@/data/airports";
import { US_CITIES } from "@/data/us-cities";
import { COUNTRIES, HOME_AIRPORTS, WORLD_CITIES } from "@/data/world-cities";
import { AIRPORTS } from "./airports";

// Where a golfer is coming from. Saved in `homeAirport` as a city ("New York
// City, NY" or "Dublin, Ireland") or, for anyone picky, one airport ("JFK"). A
// city covers every main airport near it.
export type Place = { value: string; name: string; lat: number; lng: number; x: number; y: number; /** Best first. */ airports: string[]; city: boolean; /** Two letters, like "US" or "IE". */ country: string };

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

/** `state` is the country for anywhere outside the US, like "UK". `airports` only comes filled in for those. */
type City = { name: string; state: string; lat: number; lng: number; key: string; country: string; airports?: string[] };
let ports: Map<string, { lat: number; lng: number; small: boolean; city: string; country: string }> | null = null;
/** Airports outside the US that people fly out of. */
export function homeAirport(code: string) {
  ports ??= new Map(HOME_AIRPORTS.split("\n").map((r) => { const [c, country, lat, lng, small, city] = r.split("|"); return [c, { lat: +lat, lng: +lng, small: small === "1", city, country }]; }));
  return ports.get(code) ?? null;
}
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[.']/g, "").replace(/^saint /, "st ").replace(/\s+/g, " ").trim();
let list: City[] | null = null, world: City[] = [], byValue: Map<string, City> | null = null;
function cities() {
  if (!list) {
    list = US_CITIES.split("\n").map((r) => { const [name, state, lat, lng] = r.split("|"); return { name, state, lat: +lat, lng: +lng, key: plain(`${name}, ${state}`), country: "US" }; });
    world = WORLD_CITIES.split("\n").map((r) => { const [name, country, lat, lng, codes] = r.split("|"), state = COUNTRIES[country]; return { name, state, lat: +lat, lng: +lng, key: plain(`${name}, ${state}`), country, airports: codes.split(",") }; });
    byValue = new Map([...world, ...list].map((c) => [`${c.name}, ${c.state}`, c]));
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

/** Every airport we know outside or inside the US. */
const airportAt = (code: string) => { const a = AIRPORTS[code]; return Object.hasOwn(AIRPORTS, code) ? { lat: a[0], lng: a[1], small: !!a[2], city: a[5], country: "US" } : homeAirport(code); };
/** "New York City, NY [EWR,JFK]" is a city with the airports someone would really use. */
const PICKED = /^(.+) \[([A-Z]{3}(?:,[A-Z]{3}){0,5})\]$/;
const REACH = 130;

export type NearAirport = { code: string; city: string; miles: number; on: boolean };
/** The airports someone could fly from, with the ones we're using switched on. */
export function airportChoices(value: string | null): NearAirport[] {
  const p = place(value), base = value && place(PICKED.exec(value)?.[1] ?? value);
  if (!p || !base) return [];
  const codes = [...Object.keys(AIRPORTS), ...HOME_AIRPORTS.split("\n").map((r) => r.slice(0, 3))];
  const all = codes.map((code) => ({ code, a: airportAt(code)! })).map(({ code, a }) => ({ code, city: a.city, small: a.small, miles: Math.round(miles(base.lat, base.lng, a.lat, a.lng)) })).filter((x) => x.miles <= REACH);
  const must = new Set([...base.airports, ...p.airports]);
  return [...all.filter((x) => must.has(x.code)), ...all.filter((x) => !must.has(x.code)).sort((a, b) => +a.small - +b.small || a.miles - b.miles)].slice(0, Math.max(6, must.size))
    .sort((a, b) => a.miles - b.miles).map(({ code, city, miles: m }) => ({ code, city, miles: m, on: p.airports.includes(code) }));
}
/** The same place with a different set of airports. Back to plain when it's what we'd pick anyway. */
export function withAirports(value: string, codes: string[]) {
  const base = PICKED.exec(value)?.[1] ?? value, p = place(base);
  if (!p || !codes.length) return value;
  return codes.length === p.airports.length && codes.every((c) => p.airports.includes(c)) ? base : `${base} [${codes.slice(0, 6).join(",")}]`;
}

const known = new Map<string, Place>();
export function place(value: string | null | undefined): Place | null {
  if (!value) return null;
  const set = PICKED.exec(value);
  if (set) {
    const base = place(set[1]);
    if (!base) return null;
    // Only airports close enough to be real choices, in the order we'd suggest them.
    const airports = [...new Set(set[2].split(","))].filter((c) => { const a = airportAt(c); return a && miles(base.lat, base.lng, a.lat, a.lng) <= REACH; });
    return airports.length ? { ...base, airports } : base;
  }
  const hit = known.get(value);
  if (hit) return hit;
  let p: Place | null = null;
  if (Object.hasOwn(AIRPORTS, value)) {
    const a = AIRPORTS[value];
    p = { value, name: value, lat: a[0], lng: a[1], x: a[3], y: a[4], airports: [value], city: false, country: "US" };
  } else if (/^[A-Z]{3}$/.test(value) && homeAirport(value)) {
    const a = homeAirport(value)!, [x, y] = mapSpot(a.lat, a.lng);
    p = { value, name: value, lat: a.lat, lng: a.lng, x, y, airports: [value], city: false, country: a.country };
  } else {
    cities();
    const c = byValue!.get(value);
    if (c?.airports) {
      const [x, y] = mapSpot(c.lat, c.lng);
      p = { value, name: c.name, lat: c.lat, lng: c.lng, x, y, airports: c.airports, city: true, country: c.country };
    } else if (c) {
      const airports = airportsNear(c.lat, c.lng), a = AIRPORTS[airports[0]];
      // Alaska and Hawaii sit in their own corner of the map.
      const [x, y] = c.lng < -130 ? [a[3], a[4]] : onMap(c.lat, c.lng);
      p = { value, name: c.name, lat: c.lat, lng: c.lng, x, y, airports, city: true, country: "US" };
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
  return p.city ? p.value : `${p.value}, ${airportByCode(p.value)?.city ?? AIRPORTS[p.value]?.[5] ?? homeAirport(p.value)?.city}`;
}

const NICK: Record<string, string> = {
  nyc: "New York City, NY", ny: "New York City, NY", "new york": "New York City, NY", la: "Los Angeles, CA", dc: "Washington, DC", sf: "San Francisco, CA", philly: "Philadelphia, PA",
  vegas: "Las Vegas, NV", nola: "New Orleans, LA", slc: "Salt Lake City, UT", okc: "Oklahoma City, OK", stl: "St. Louis, MO", kc: "Kansas City, MO", chi: "Chicago, IL", indy: "Indianapolis, IN",
  "long island": "Hempstead, NY", "twin cities": "Minneapolis, MN", jax: "Jacksonville, FL", "ft lauderdale": "Fort Lauderdale, FL",
  munchen: "Munich, Germany", ldn: "London, UK", hk: "Hong Kong, Hong Kong",
};

export type Found = { value: string; title: string; note: string; city: boolean };
const cityRow = (value: string): Found => ({ value, title: value, note: airportsOf(place(value)!), city: true });

/** Someone typing in Europe wants "Cork, Ireland" before "Corktown". Someone in Ohio doesn't. */
const inUS = () => { try { return /^(America|US|Pacific\/Honolulu)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { return true; } };
/** The same name can be in two countries, so put the place most people mean first. About the 600 biggest cities. */
const famous = (c: City) => c.country !== "US" && world.indexOf(c) < 600;

/** Cities first, biggest first, then single airports. */
export function searchPlaces(typed: string, limit = 8): Found[] {
  const q = plain(typed);
  if (!q) return [];
  const us = cities(), all = inUS() ? [...us, ...world] : [...world, ...us];
  const nick = NICK[q] && byValue!.has(NICK[q]) ? [NICK[q]] : [];
  const exactName = all.filter((c) => plain(c.name) === q).sort((a, b) => +famous(b) - +famous(a)).slice(0, 4);
  const starts = q.length > 1 ? all.filter((c) => c.key.startsWith(q)) : [];
  const inside = q.length > 2 ? all.filter((c) => !c.key.startsWith(q) && c.key.includes(` ${q}`)) : [];
  // Leave room for both when a few letters match a lot of places.
  const away = starts.filter((c) => (c.country === "US") !== inUS()).slice(0, 2);
  const towns = [...new Set([...nick, ...[...exactName, ...starts.slice(0, 4), ...away, ...starts.slice(4), ...inside].map((c) => `${c.name}, ${c.state}`)])].slice(0, 6).map(cityRow);
  const usPorts = US_AIRPORTS.filter((a) => Object.hasOwn(AIRPORTS, a.code) && (a.code.toLowerCase() === q || (q.length > 2 && plain(`${a.name} ${a.city}`).includes(q))))
    .map((a): Found => ({ value: a.code, title: a.code, note: `${a.name} only`, city: false }));
  const other = /^[a-z]{3}$/.test(q) ? homeAirport(q.toUpperCase()) : null;
  const all3 = other ? [{ value: q.toUpperCase(), title: q.toUpperCase(), note: `${other.city} only`, city: false }, ...usPorts] : usPorts;
  const exact = all3.filter((p) => p.value.toLowerCase() === q);
  return [...exact, ...towns, ...all3.filter((p) => !exact.includes(p))].slice(0, limit);
}

/** For someone who types it all and never taps the list. */
export function exactPlace(typed: string): string | null {
  const q = plain(typed), code = q.toUpperCase();
  if (!q) return null;
  if (Object.hasOwn(AIRPORTS, code) || (/^[A-Z]{3}$/.test(code) && homeAirport(code) && ![...cities(), ...world].some((c) => c.key.startsWith(q)))) return code;
  const us = cities();
  if (NICK[q] && byValue!.has(NICK[q])) return NICK[q];
  const hits = (inUS() ? [...us, ...world] : [...world, ...us]).filter((x) => x.key === q || plain(x.name) === q).sort((a, b) => +famous(b) - +famous(a));
  return hits[0] ? `${hits[0].name}, ${hits[0].state}` : null;
}
