// Cities and airports outside the US, so anyone in the world can say where
// they're coming from. Writes src/data/world-cities.ts.
// Usage: node src/scripts/build-world-places.mjs <folder with all-the-cities in "package" and OurAirports' airports.csv>
import fs from "fs";
import path from "path";
import { createRequire } from "module";
const dir = path.resolve(process.argv[2]), cities = createRequire(import.meta.url)(path.join(dir, "package"));

// Places golfers travel from a lot get their smaller towns too.
const GOLF = new Set("GB IE CA AU NZ ZA SE DK NO FI NL BE CH AT ES PT AE IS SG HK LU JE GG IM BM KY BS BB JM TT".split(" "));
const MAIN = "LHR LGW STN MAN EDI GLA DUB ORK SNN BFS BHX BRS LTN CDG ORY NCE AMS BRU FRA MUC DUS BER HAM ZRH GVA VIE MAD BCN AGP PMI LIS OPO FAO FCO MXP VCE ATH IST SAW CPH ARN GOT OSL HEL KEF WAW PRG BUD OTP YYZ YUL YVR YYC YEG YOW YHZ YWG MEX CUN GDL MTY GRU GIG EZE SCL BOG LIM PTY SJO SYD MEL BNE PER ADL AKL CHC WLG HND NRT KIX ICN PEK PVG CAN HKG TPE SIN KUL BKK CGK MNL DEL BOM BLR DXB AUH DOH RUH JED TLV CAI CMN JNB CPT DUR NBO LOS ADD".split(" ");
const NAME = { GB: "UK", AE: "UAE", HK: "Hong Kong", CD: "DR Congo", CI: "Ivory Coast", MM: "Myanmar", TR: "Turkey", CZ: "Czechia" };
/** GeoNames uses the Irish names. */
const CALL = { Luimneach: "Limerick", Gaillimh: "Galway", "Loch Garman": "Wexford", "Port Láirge": "Waterford", "Cluain Meala": "Clonmel", "An Cabhán": "Cavan", "An Muileann gCearr": "Mullingar", "Trá Lí": "Tralee", "Londonderry County Borough": "Derry" };
const say = new Intl.DisplayNames(["en"], { type: "region" }), country = (c) => NAME[c] ?? say.of(c);

const csv = (line) => [...line.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"'));
const [head, ...rows] = fs.readFileSync(path.join(dir, "airports.csv"), "utf8").trim().split("\n").map(csv);
const col = Object.fromEntries(head.map((h, i) => [h, i]));
const ports = rows.filter((r) => r[col.scheduled_service] === "yes" && /^[A-Z]{3}$/.test(r[col.iata_code]) && r[col.iso_country] !== "US" && /large|medium/.test(r[col.type]))
  .map((r) => ({ code: r[col.iata_code], lat: +r[col.latitude_deg], lng: +r[col.longitude_deg], big: MAIN.includes(r[col.iata_code]), mid: r[col.type] === "large_airport", cc: r[col.iso_country], city: r[col.municipality].replace(/\s*\(.*\)/, "").split(/[,/]/)[0].trim() || r[col.name] }));

const rad = Math.PI / 180;
const miles = (a, b) => 3959 * Math.acos(Math.min(1, Math.sin(a.lat * rad) * Math.sin(b.lat * rad) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos((a.lng - b.lng) * rad)));
/** Main airports within about an hour, best first. Otherwise the closest one, plus a big one you could drive to. */
function near(c) {
  const all = ports.filter((p) => Math.abs(p.lat - c.lat) < 4 && Math.abs(p.lng - c.lng) < 7 && p.cc === c.cc).map((p) => ({ p, d: miles(p, c) })).sort((a, b) => a.d - b.d);
  const main = all.filter((x) => x.p.big && x.d < 60).sort((a, b) => MAIN.indexOf(a.p.code) - MAIN.indexOf(b.p.code)).slice(0, 3);
  if (main.length) return main.map((x) => x.p.code);
  const local = all.find((x) => x.p.mid && x.d < 60) ?? all.find((x) => x.d < 120), hub = all.find((x) => x.p.big && x.d < 130);
  return [...new Set([local, hub].filter(Boolean).map((x) => x.p.code))];
}

const seen = new Set(), out = [];
for (const c of cities.sort((a, b) => b.population - a.population)) {
  if (c.country === "US" || c.country === "PR" || !/^PPL/.test(c.featureCode) || c.population < (c.country === "IE" ? 15000 : GOLF.has(c.country) ? 40000 : 250000)) continue;
  const row = { lat: c.loc.coordinates[1], lng: c.loc.coordinates[0], cc: c.country }, name = CALL[c.name] ?? c.name.replace(/\|/g, ""), id = `${name}|${row.cc}`;
  const codes = near(row);
  if (seen.has(id) || !codes.length) continue;
  seen.add(id); out.push({ ...row, name, codes });
}
const used = new Set([...out.flatMap((c) => c.codes), ...MAIN]), ccs = [...new Set([...out.map((c) => c.cc), ...ports.filter((p) => used.has(p.code)).map((p) => p.cc)])].sort();
const body = `// Cities and airports outside the US, biggest cities first. Made by
// src/scripts/build-world-places.mjs from GeoNames (CC BY 4.0) and OurAirports.
export const COUNTRIES: Record<string, string> = ${JSON.stringify(Object.fromEntries(ccs.map((c) => [c, country(c)])))};
/** "name|country|lat|lng|airports, best first" */
export const WORLD_CITIES = \`${out.map((c) => [c.name, c.cc, c.lat.toFixed(2), c.lng.toFixed(2), c.codes.join(",")].join("|")).join("\n").replace(/`/g, "'")}\`;
/** "code|country|lat|lng|1 if it's a smaller one|city" */
export const HOME_AIRPORTS = \`${ports.filter((p) => used.has(p.code)).map((p) => [p.code, p.cc, p.lat.toFixed(2), p.lng.toFixed(2), p.big || p.mid ? 0 : 1, p.city.replace(/[|`]/g, "'")].join("|")).join("\n")}\`;
`;
fs.writeFileSync(new URL("../data/world-cities.ts", import.meta.url), body);
console.log(out.length, "cities,", used.size, "airports,", ccs.length, "countries,", body.length, "bytes");
