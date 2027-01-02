// Where the group books once a trip is locked in. Lodging goes through our
// Expedia Group creator links (Expedia and Vrbo), so Tour It earns a commission
// if they book there. Links go straight to Expedia's own affiliate address:
// their terms don't allow redirects through our site.
import { AREAS } from "./areas";
import { AIRPORTS } from "./airports";
import { WORLD_AIRPORTS } from "./worldAirports";
import { place } from "./places";
import { landDay, leaveDay } from "./flights";
import { span } from "./format";
import type { Destination, TripCourse } from "./types";

// Tracking codes from Tour It's Expedia Group Travel Creator account
// (Link Builder output, Dec 31 2026). They show in every link we hand out,
// so they aren't secret. Env vars win, in case the account ever changes.
const EXPEDIA = { camref: process.env.NEXT_PUBLIC_EXPEDIA_CAMREF || "1100l6DMoj", creativeref: process.env.NEXT_PUBLIC_EXPEDIA_CREATIVEREF || "1100l68075" };
const VRBO = { camref: process.env.NEXT_PUBLIC_VRBO_CAMREF || "1011l6Apk3", creativeref: process.env.NEXT_PUBLIC_VRBO_CREATIVEREF || "1101l63118" };

const GATEWAYS = ["JFK", "BOS", "IAD", "ATL", "MIA", "ORD", "DFW", "IAH", "LAX", "SFO", "SEA", "PHL", "EWR"];

export type BookLink = { label: string; note: string; href: string; paid: boolean };
export type BookPlan = { stay: BookLink[]; golf: (BookLink & { courseId: string })[]; fly: BookLink | null };

const q = (o: Record<string, string>) => new URLSearchParams(o).toString();

function expedia(page: string) {
  return `https://expedia.com/affiliate?${q({ siteid: "1", landingPage: page, camref: EXPEDIA.camref, creativeref: EXPEDIA.creativeref })}`;
}
function vrbo(page: string) {
  return `https://vrbo.com/affiliate?${q({ landingPage: page, camref: VRBO.camref, creativeref: VRBO.creativeref })}`;
}

/** Only plain web addresses from our course table make it onto the page. */
export function safeSite(raw: string | null | undefined) {
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch { return null; }
}

/**
 * Booking links for one locked-in trip.
 * `home` is the golfer looking at it (city or airport), when we know it.
 */
export function bookingPlan(o: {
  dest: Pick<Destination, "slug" | "name" | "area" | "state" | "town" | "airport" | "abroad"> | null; start: string; end: string; courses: TripCourse[];
  crew: number; home?: string | null; sites?: Record<string, string>; town?: string | null; /** Most of the group flies through the first night. */ overnight?: boolean;
}): BookPlan {
  // Region names like "Central Florida" make poor searches, so the courses' own town comes first.
  const where = o.town || (!o.dest ? "" : `${o.dest.town ?? o.dest.area}, ${o.dest.abroad?.country ?? o.dest.state.split("-")[0]}`);
  const near = where.split(",")[0];
  const people = String(Math.max(1, Math.min(16, o.crew)));
  const checkIn = landDay(o.start, o.end, !!o.overnight), takeOff = leaveDay(o.home, o.dest?.airport ?? "", o.start, o.end, !!o.overnight);
  const stay: BookLink[] = where && o.start && o.end ? [
    { label: "Houses on Vrbo", note: `Whole houses near ${near} for ${people}`, paid: true,
      href: vrbo(`https://www.vrbo.com/search?${q({ destination: where, startDate: checkIn, endDate: o.end, adults: people })}`) },
    { label: "Hotels on Expedia", note: `Hotels and resorts near ${near}`, paid: true,
      href: expedia(`https://www.expedia.com/Hotel-Search?${q({ destination: where, startDate: checkIn, endDate: o.end })}`) },
  ] : [];

  const golf = o.courses.map((c) => {
    const site = safeSite(o.sites?.[c.id] ?? c.url);
    return site
      ? { courseId: c.id, label: c.name, note: c.guest ? "Resort guests book tee times with their stay" : "Course website", href: site, paid: false }
      : { courseId: c.id, label: c.name, note: "Search for tee times", href: `https://www.google.com/search?${q({ q: `${c.name} tee times` })}`, paid: false };
  });

  const from = place(o.home ?? null);
  const abroad = !!o.dest && !!WORLD_AIRPORTS[o.dest.airport];
  const big = o.dest ? AREAS[o.dest.slug]?.[7] : undefined; // the closest one needs a connection, so send them to the one with flights
  const to = o.dest && (abroad || AIRPORTS[o.dest.airport]) ? big ?? o.dest.airport : "";
  // The closest airport is fine at home. Overseas, start with the one that has the flights.
  const out = from && ((abroad && GATEWAYS.find((g) => from.airports.includes(g))) || from.airports[0]);
  const fly = from && to && !from.airports.includes(to)
    ? { label: `Flights from ${from.name}`, note: `Into ${to}, ${span(takeOff, o.end)}${big ? `. ${o.dest!.airport} is closer but needs a connection` : ""}`, paid: false,
        href: `https://www.google.com/travel/flights?${q({ q: `Flights to ${to} from ${out ?? from.name} on ${takeOff} through ${o.end}` })}` }
    : null;
  return { stay, golf, fly };
}
