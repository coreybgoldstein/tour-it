// Puts Theegala's checked fees into the US trip areas in destinations.ts.
// Run: node src/scripts/apply-us-fees.mjs
// The course's own page turns a guess into a real price. Another site's figure
// replaces our guess but stays marked as an estimate. Prices seen only in a
// search result title are ignored.
import fs from "fs";
const FILE = "src/lib/group-trip/destinations.ts", GUEST_ONLY = /not open to (the )?general public|tee times only for registered|only .*hotel guests|own guests only|resort guests only|public cannot play|members, resort guests and/i;
const OTHERS = /golfscout|greenfeetracker|lieoftheland|localgreenfees|carl\.golf|beyond50|getaways|golfinggeorgia|newyorkstate\.golf|golfdigest|golfscottsdale|golfnebraska|golflink|greenskeeper|golfnow|golfintampa|opencourse|privateiq|golfwilliamsburg/;
/** Read by hand and not good enough to use. */
const IGNORE = new Set(["MetroWest Golf Club", "Silverado Golf Club", "Painted Desert Golf Club", "Bay Harbor Golf Club"]);
const checks = new Map();
const ROUNDS = fs.readdirSync("research/courses").filter((d) => /^prices/.test(d)).sort((a, b) => (a === "prices-nightly") - (b === "prices-nightly") || (a < b ? -1 : 1));
for (const d of ROUNDS) for (const f of ["us-east", "us-west-canada"]) {
  const p = `research/courses/${d}/${f}.json`;
  if (fs.existsSync(p)) for (const c of JSON.parse(fs.readFileSync(p, "utf8")).feeChecks ?? []) if (c.fee || !checks.get(c.id)?.fee) checks.set(c.id, { ...c, note: c.official ? c.note ?? "" : [checks.get(c.id)?.note, c.note].filter(Boolean).join(" ") });
}
const gone = [];
let s = fs.readFileSync(FILE, "utf8"), real = 0, better = 0, guest = 0;
s = s.split("\n").map((line) => {
  const c = checks.get(line.match(/\{id: "([^"]+)"/)?.[1]);
  if (c && /ANSWER: private/.test(c.note)) { gone.push(c.name); return null; }
  if (!c || !/\best: true/.test(line)) return line;
  if (c.official && /public can book/i.test(c.note)) line = line.replace("guest: true", "guest: false");
  if (GUEST_ONLY.test(c.note)) { if (/guest: false/.test(line)) guest++; line = line.replace("guest: false", "guest: true"); }
  if (!c.fee || IGNORE.has(c.name) || /title only|inferred/i.test(c.note)) return line;
  // A "from" price or a ballpark isn't better than our guess, so the guess and its label stay.
  if (!c.official && /\bfrom['"]? |['"]from|off-?peak|off-?season|indicative|weak\b|average|not a (confirmed )?peak/i.test(c.note)) return line;
  const own = c.official ?? (!OTHERS.test(c.source ?? "") && !/third.party/i.test(c.note));
  if (own) real++; else better++;
  return line.replace(/fee: \d+/, `fee: ${Math.round(c.fee)}`).replace(/\best: true(, rough: true)?/, `est: ${!own}`);
}).filter((line) => line !== null).join("\n");
fs.writeFileSync(FILE, s);
console.log(`${real} real prices, ${better} better estimates, ${guest} now marked resort guests only, ${(s.match(/\best: true/g) ?? []).length} still estimates${gone.length ? `, took out ${gone.join(", ")} (private)` : ""}`);
