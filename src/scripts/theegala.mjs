// Theegala's nightly price run.
//   node src/scripts/theegala.mjs next 40      prints the next courses to price
//   node src/scripts/theegala.mjs save f.json  files what was found, then rebuilds every trip area
// Only research/courses and the generated trip area files change. Nothing here touches the database.
import fs from "fs";
import { execFileSync } from "child_process";

const DIR = "research/courses/", OUT = "src/lib/group-trip/", NIGHT = `${DIR}prices-nightly/`, LOG = `${NIGHT}checked.json`;
const read = (f, or) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : or);
const today = new Date().toISOString().slice(0, 10);
const days = (d) => (d ? (Date.parse(today) - Date.parse(d)) / 864e5 : 9999);
const files = fs.readdirSync(DIR).filter((f) => /^[a-z-]+\.json$/.test(f));
const rounds = fs.readdirSync(DIR).filter((d) => /^prices/.test(d)).sort((a, b) => (a === "prices-nightly") - (b === "prices-nightly") || (a < b ? -1 : 1));
const home = new Map(), latest = new Map();
for (const f of files) {
  for (const c of [...read(DIR + f).courses, ...rounds.flatMap((d) => read(`${DIR}${d}/${f}`, {}).newCourses ?? [])]) home.set(c.key, { ...c, file: f });
  for (const d of rounds) for (const c of read(`${DIR}${d}/${f}`, {}).courses ?? []) if (c.fee || !latest.get(c.key)?.fee) latest.set(c.key, c);
}
const checked = read(LOG, {});
const pages = new Map(Object.entries(read(`${DIR}towns/us-pages.json`, {})).map(([k, v]) => [v.id, k]));

/** Every course in the planner whose price we'd like to improve. */
function wanted() {
  const out = new Map();
  for (const f of ["worldDestinations.ts", "destinations.ts", "moreDestinations.ts"]) {
    let area = "";
    for (const line of fs.readFileSync(OUT + f, "utf8").split("\n")) {
      area = line.match(/"?slug"?: ?"([^"]+)"/)?.[1] ?? area;
      const id = line.match(/"?id"?: ?"([^"]+)"/)?.[1];
      if (!id || !/\best"?: ?true/.test(line)) continue;
      const key = pages.get(id) ?? (id.startsWith("w:") ? id.slice(2) : id), c = home.get(key), last = latest.get(key);
      if (out.has(key)) continue;
      out.set(key, {
        key, name: line.match(/"?name"?: ?"((?:[^"\\]|\\.)*)"/)[1], city: c?.city ?? null, country: c?.country ?? "US", area, stars: +(line.match(/"?stars"?: ?(\d)/)?.[1] ?? 4),
        rough: /"?rough"?: ?true/.test(line), ourPriceUSD: +line.match(/"?fee"?: ?(\d+)/)[1], website: c?.website ?? null,
        lastFound: last?.fee ? `${last.fee} ${last.currency ?? "USD"} (${last.feeYear ?? "undated"})` : null, checked: checked[key] ?? null,
      });
    }
  }
  return [...out.values()];
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "next") {
  // Guesses first, best courses first. Anything looked at lately waits its turn. After that, freshen old estimates.
  const list = wanted().filter((x) => days(x.checked) > (x.rough ? 45 : 120)).sort((a, b) => +b.rough - +a.rough || days(b.checked) - days(a.checked) || b.stars - a.stars || (a.area < b.area ? -1 : 1));
  const all = wanted();
  console.error(`${all.filter((x) => x.rough).length} guesses left, ${all.length} estimates in all, ${list.length} due`);
  // Keep a night's work to a few places so one search can settle several courses.
  const pick = list.slice(0, +arg || 40).sort((a, b) => (a.area < b.area ? -1 : 1));
  console.log(JSON.stringify(pick, null, 1));
} else if (cmd === "save") {
  const got = read(arg)?.courses;
  if (!Array.isArray(got)) throw new Error("Needs { courses: [...] }");
  const before = wanted().filter((x) => x.rough).length;
  fs.mkdirSync(NIGHT, { recursive: true });
  let priced = 0;
  for (const c of got) {
    const h = home.get(c.key), us = !h && /^[0-9a-f-]{36}$/.test(c.key ?? "");
    if (!h && !us) { console.log("skipped, unknown key:", c.key); continue; }
    if (c.fee != null && !(typeof c.fee === "number" && c.fee > 0 && /^[A-Z]{3}$/.test(c.currency ?? "") && /^https?:\/\//.test(c.feeSource ?? ""))) { console.log("skipped, a price needs a currency and a source:", c.key); continue; }
    if (c.fee) priced++;
    const f = `${NIGHT}${h?.file ?? "us-east.json"}`, box = read(f, { courses: [], feeChecks: [] });
    if (h) box.courses = [...box.courses.filter((x) => x.key !== c.key), c];
    else box.feeChecks = [...box.feeChecks.filter((x) => x.id !== c.key), { id: c.key, name: c.name ?? "", fee: c.fee, feeYear: c.feeYear, access: c.access, source: c.feeSource, official: !!c.official, open: c.open, note: c.note ?? "" }];
    fs.writeFileSync(f, JSON.stringify(box, null, 1) + "\n");
    checked[c.key] = today;
  }
  fs.writeFileSync(LOG, JSON.stringify(checked, Object.keys(checked).sort(), 0) + "\n");
  for (const s of ["apply-us-fees.mjs", "build-trip-areas.mjs"]) execFileSync("node", [`src/scripts/${s}`], { stdio: ["ignore", "ignore", "inherit"] });
  console.log(`Looked at ${got.length}, priced ${priced}. Guesses: ${before} before, ${wanted().filter((x) => x.rough).length} now.`);
  const watch = got.filter((c) => c.open === "no" || c.access === "private");
  if (watch.length) console.log("Closed or private, needs a person to look:", watch.map((c) => c.key).join(", "));
} else console.log("Use: next [count] or save <file>");
