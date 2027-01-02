// Overnight flights. A trip's dates run from the day people leave home to the
// day they're back, so a group flying New York to Dublin on Wednesday night
// lands on Thursday: one less hotel night, and no golf on day one.
import { AIRPORTS } from "./airports";
import { addDays, day, nightsBetween } from "./format";
import { homeAirport, place } from "./places";
import { travel } from "./travel";
import { WORLD_AIRPORTS } from "./worldAirports";

const lngOf = (code: string) => WORLD_AIRPORTS[code]?.[1] ?? AIRPORTS[code]?.[1] ?? homeAirport(code)?.lng ?? null;
const acrossAtlantic = (from: number, to: number) => from < -30 && to > -30 && to < 60;

/** From North or South America to Europe or Morocco. Nearly every flight leaves in the evening and lands the next day. */
export function fliesOvernight(home: string | null | undefined, airport: string) {
  const a = place(home), to = lngOf(airport);
  return !!a && to != null && acrossAtlantic(a.lng, to);
}
/** A long way east on the same side of the ocean, like Los Angeles to Florida. A red-eye is a choice there, not a given. */
function couldRedEye(home: string | null | undefined, airport: string) {
  const a = place(home), to = lngOf(airport), t = a && to != null ? travel(home, airport, 0) : null;
  return !!a && to != null && t!.how === "fly" && to < -30 && to - a.lng >= 30 && t!.hours >= 4;
}
/** Does most of the group land the morning after the first day? `zone` is the captain's part of the world, for when nobody has added a city. */
export function groupOvernight(homes: (string | null | undefined)[], airport: string, zone?: unknown) {
  const known = homes.filter((h) => !!place(h)), to = lngOf(airport);
  if (!known.length) return to != null && to > -30 && to < 60 && !["UKI", "EU", "ANY"].includes(String(zone));
  return known.filter((h) => fliesOvernight(h, airport)).length * 2 > known.length;
}
/** The first day on the ground. Two-day trips are too short to lose one. */
export const landDay = (start: string, end: string, overnight: boolean) => (start && overnight && nightsBetween(start, end) >= 2 ? addDays(start, 1) : start);
/** Nights that need a bed. */
export const bedNights = (start: string, end: string, overnight: boolean) => nightsBetween(landDay(start, end, overnight), end);

const wd = (d: string) => day(d, { weekday: "long" });
/** For the whole group, on a trip card. `open` means the dates aren't settled yet, so no weekdays. */
export const groupFlight = (start: string, end: string, overnight: boolean, open = false) =>
  !start || landDay(start, end, overnight) === start ? null : open ? "Overnight flight the first night, landing the next day" : `Fly ${wd(start)} night, land ${wd(addDays(start, 1))}`;

/** For one golfer, going by where they live. Null when there's nothing unusual to say. */
export function myFlight(home: string | null | undefined, airport: string, start: string, end: string, overnight: boolean, open = false): string | null {
  const a = place(home);
  if (!a || !start) return null;
  const mine = fliesOvernight(home, airport), land = landDay(start, end, overnight), late = land !== start, before = addDays(start, -1);
  if (late && mine) return groupFlight(start, end, true, open);
  if (late) return open ? "Most of the group lands on the second day, so meet them then" : `Most of the group lands ${wd(land)}, so meet them then`;
  if (mine) return open ? "You'd fly the night before the first day" : `Fly ${wd(before)} night, land ${wd(start)}`;
  if (couldRedEye(home, airport)) return open ? "A red-eye the night before is an option" : `A ${wd(before)} red-eye is an option, landing ${wd(start)} morning`;
  return null;
}
/** The day this golfer takes off. */
export const leaveDay = (home: string | null | undefined, airport: string, start: string, end: string, overnight: boolean) => {
  const land = landDay(start, end, overnight);
  return !start ? start : fliesOvernight(home, airport) ? addDays(land, -1) : land;
};
