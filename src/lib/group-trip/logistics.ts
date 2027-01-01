// How a trip works on the ground: which airport, how far to the beds, how far
// to each course. Drive times are our own estimates from the distance, so
// everything here says "about".
import { AIRPORTS } from "./airports";
import { DESTINATIONS } from "./allDestinations";
import { DETOURS } from "./areaDetours";
import { AREAS } from "./areas";
import { miles } from "./places";
import type { Destination, TripCourse } from "./types";
import { WORLD_AIRPORTS } from "./worldAirports";

export type Port = { code: string; city: string; lat: number; lng: number; /** Usually means a connection. */ small: boolean; /** Minutes to where you're staying. */ toBase: number };
export type Ground = {
  d: Destination; abroad: boolean; base: { name: string; lat: number; lng: number };
  /** The closest airport. */ port: Port; /** A bigger one worth the drive, when the closest needs a connection. */ gate: Port | null;
  /** Same order as the trip, with minutes from where you're staying. */ stops: { c: TripCourse; min: number }[];
  /** Close by and not the big one. */ first: { c: TripCourse; min: number }; longest: { c: TripCourse; min: number };
  /** Airport and back, plus there and back for every course. */ total: number;
};

/** Straight line to road time. Back roads abroad wind more and go slower. */
export function driveMin(a: { lat: number; lng: number }, b: { lat: number; lng: number }, abroad: boolean, around = 1) {
  const m = miles(a.lat, a.lng, b.lat, b.lng) * around * (abroad ? (around > 1 ? 1.25 : 1.4) : 1.28);
  const mph = abroad ? (m < 11 ? 28 : m < 60 ? 40 : 50) : m < 10 ? 28 : m < 50 ? 42 : 56;
  return (m / mph) * 60;
}
/** "20 min", "1 hr 15 min". Rounded, because they're estimates. */
export function minutes(n: number) {
  const r = n < 8 ? 5 : n < 60 ? Math.round(n / 5) * 5 : Math.round(n / 15) * 15, h = Math.floor(r / 60), m = r % 60;
  return h ? `${h} hr${m ? ` ${m} min` : ""}` : `${m} min`;
}

export function airport(code: string): Omit<Port, "toBase"> | null {
  const w = WORLD_AIRPORTS[code], a = AIRPORTS[code];
  return w ? { code, lat: w[0], lng: w[1], small: !!w[2], city: w[3] } : a ? { code, lat: a[0], lng: a[1], small: !!a[2], city: a[5] } : null;
}

/** Nobody wants a long drive the morning after a flight, so: the cheapest course that's close, and not the big one if there's a choice. */
function opener(stops: Ground["stops"]) {
  const byFee = [...stops].sort((x, y) => x.c.fee - y.c.fee), pool = byFee.length > 1 ? byFee.slice(0, -1) : byFee;
  const reach = Math.max(45, Math.min(...pool.map((x) => x.min)) + 5);
  return pool.find((x) => x.min <= reach) ?? pool[0];
}

export function ground(slug: string, courses: TripCourse[]): Ground | null {
  const d = DESTINATIONS.find((x) => x.slug === slug), a = AREAS[slug], port = d && airport(d.airport);
  if (!d || !a || !port || !courses.length) return null;
  const abroad = !!d.abroad, base = { name: a[4], lat: a[5], lng: a[6] }, big = a[7] ? airport(a[7]) : null;
  const stops = courses.map((c) => ({ c, min: driveMin(base, c, abroad, DETOURS[`${slug}|${c.id}`]) }));
  const toBase = Math.max(d.airportMin, 5);
  return {
    d, abroad, base, port: { ...port, toBase }, gate: big && { ...big, toBase: a[8]! }, stops,
    first: opener(stops), longest: [...stops].sort((x, y) => y.min - x.min)[0],
    total: 2 * ((big ? a[8]! : toBase) + stops.reduce((s, x) => s + x.min, 0)),
  };
}
