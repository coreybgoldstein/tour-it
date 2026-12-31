// Tiger's check. Flags anything odd in the trip areas made by build-trip-areas.mjs.
// Run: npx tsx src/scripts/check-trip-areas.mjs
import * as W from "../lib/group-trip/worldDestinations.ts";
import * as A from "../lib/group-trip/worldAirports.ts";
import * as H from "../lib/group-trip/destinations.ts";
import * as M from "../lib/group-trip/moreDestinations.ts";
const list = (W.WORLD_DESTINATIONS ?? W.default.WORLD_DESTINATIONS), air = (A.WORLD_AIRPORTS ?? A.default.WORLD_AIRPORTS), home = [...(H.DESTINATIONS ?? H.default.DESTINATIONS), ...(M.MORE_DESTINATIONS ?? M.default.MORE_DESTINATIONS)];
const r = Math.PI / 180, mi = (a, b, c, d) => 3959 * Math.acos(Math.min(1, Math.sin(a * r) * Math.sin(c * r) + Math.cos(a * r) * Math.cos(c * r) * Math.cos((b - d) * r)));
let bad = 0;
const say = (...x) => { bad++; console.log(...x); };
const ids = new Map();
for (const d of [...list, ...home]) {
  const med = (k) => d.courses.map((c) => c[k]).sort((a, b) => a - b)[Math.floor(d.courses.length / 2)], lat = med("lat"), lng = med("lng");
  for (const c of d.courses) {
    const m = mi(lat, lng, c.lat, c.lng);
    if (m > 50) say(d.slug, "|", c.name, "is", Math.round(m), "miles from the rest");
    if (c.fee < 25 || c.fee > 1000) say(d.slug, "|", c.name, "costs", c.fee);
    if (!c.name || /undefined|null/.test(c.name)) say(d.slug, "bad name", c);
  }
  const a = air[d.airport];
  if (a) { const m = mi(lat, lng, a[0], a[1]); if (m > Math.max(30, d.airportMin * 1.05)) say(d.slug, "|", d.airport, Math.round(m), "miles away but listed as", d.airportMin, "minutes"); }
  if (!d.tags.length || !d.stay || d.season.length !== 2) say(d.slug, "is missing tags, a place to stay or a season");
  if (ids.has(d.slug)) say("two areas called", d.slug); ids.set(d.slug, 1);
}
console.log(bad ? `${bad} to look at` : "All clear", `${list.length} areas abroad, ${home.length} at home`);
