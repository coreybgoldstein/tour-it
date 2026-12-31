// Turns the course research in research/courses into trip areas the planner can
// use. Run: node src/scripts/build-trip-areas.mjs
// An area needs 3 or more bookable courses. Prices from anywhere but the
// course's own site stay marked as estimates (est). When we have no price we can
// stand behind, the course goes in with a rough guess (rough), and lands on
// research/courses/needs-price.csv so we know what to dig into next.
// Courses with no source at all stay out: we can't say visitors can play them.
// Nothing here touches the database.
import fs from "fs";

const DIR = "research/courses/", OUT = "src/lib/group-trip/";
const read = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null);
/** To US dollars. Rounded, set December 2026. Fees are ballparks, so a few percent either way is fine. */
const USD = { USD: 1, GBP: 1.33, EUR: 1.17, CAD: 0.72, MXN: 0.056, CHF: 1.25, SEK: 0.106, DKK: 0.157, NOK: 0.099, ISK: 0.008, MAD: 0.108, BGN: 0.6, CZK: 0.048, BBD: 0.5, BSD: 1, BMD: 1, JMD: 0.0063, DOP: 0.016, CRC: 0.002, PLN: 0.275, AWG: 0.56, XCD: 0.37, TRY: 0.022 };

const HEAT = "Everyone needs a passport.";
const UK = "Everyone needs a passport and a UK travel permit, called an ETA. Some clubs ask for proof of handicap.";
const EU = "Everyone needs a passport that's good for at least three months after the trip.";
const PLACE = {
  DO: ["DO", "Dominican Republic", HEAT], JM: ["JM", "Jamaica", HEAT], BB: ["BB", "Barbados", HEAT], BS: ["BS", "Bahamas", HEAT], CW: ["CW", "Curacao", "Everyone needs a passport."],
  PR: ["PR", "Puerto Rico", "No passport needed for US citizens."],
  BM: ["BM", "Bermuda", "Everyone needs a passport. Visitors can't rent cars, so plan on taxis."],
  MX: ["MX", "Mexico", "Everyone needs a passport. Read the latest State Department advisory before you book."], PA: ["PA", "Panama", "Everyone needs a passport. October and November are the wettest months."], AW: ["AW", "Aruba", "Everyone needs a passport."], TC: ["TC", "Turks and Caicos", HEAT], AG: ["AG", "Antigua", HEAT],
  MA: ["EU", "Morocco", "Everyone needs a passport."], CR: ["CR", "Costa Rica", "Everyone needs a passport. September and October are the wettest months."],
  CA: ["CAN", "Canada", "Everyone needs a passport. The golf season is short, so summer tee times go early."],
  "GB-SCT": ["SCT", "Scotland", UK], "GB-ENG": ["ENG", "England", UK], "GB-WLS": ["WAL", "Wales", UK], "GB-NIR": ["IRL", "Northern Ireland", UK],
  IE: ["IRL", "Ireland", "Everyone needs a passport. Ask about tee times first, because the top links fill up early."],
  PT: ["PT", "Portugal", EU], ES: ["ES", "Spain", EU],
};
const EUROPE = { FR: "France", IT: "Italy", GR: "Greece", NL: "Netherlands", SE: "Sweden", DK: "Denmark", IS: "Iceland", BE: "Belgium", DE: "Germany", AT: "Austria", CH: "Switzerland", CZ: "Czechia", BG: "Bulgaria", CY: "Cyprus", TR: "Turkey", FI: "Finland" };
for (const [k, v] of Object.entries(EUROPE)) PLACE[k] = ["EU", v, EU];
/** State Department says don't go (Sinaloa) or reconsider (Sonora, Baja California), checked December 2026. */
const SKIP_AREAS = new Set(["mazatlan", "puerto-penasco", "tijuana-ensenada", /* needs a flight between islands */ "madeira",
  // Home areas already covered in destinations.ts and moreDestinations.ts.
  "rtj-montgomery-opelika", "rtj-birmingham", "golden-isles", "albuquerque-santa-fe", "chambers-bay-puget-sound"]);
const KNOW = { "puerto-vallarta-nayarit": "Everyone needs a passport. The State Department says to reconsider travel to Jalisco, so read its latest advisory first.", "st-andrews": "The Old Course isn't guaranteed. Tee times come from a ballot or a package. Everyone needs a passport and a UK travel permit, called an ETA." };
/** Shoulder seasons the research left out: these places play well in fall and winter too. */
const SEASON = { "vilamoura-quinta-do-lago": [9, 6], "lagos-portimao": [9, 6], "eastern-algarve": [9, 6], "comporta-troia": [9, 6], "lisbon-cascais-sintra": [3, 11], belek: [9, 5], "costa-navarino": [3, 11], "lake-garda": [4, 10], bermuda: [4, 11], mallorca: [9, 6], "girona-costa-brava": [3, 11], marbella: [9, 6], sotogrande: [9, 6], "cabot-cape-breton": [6, 10] };
/** Left out on purpose, checked December 2026: no visitor times left in 2027, closed, or members and guests only. */
const LEAVE_OUT = new Set(["royal-birkdale-golf-club", "royal-liverpool-golf-club", "european-club", "san-lorenzo", "cabo-del-sol-cove-club", "apes-hill", "palmas-flamboyan", "palmas-palm", "dorado-beach-east", "dorado-beach-pineapple", "el-bosque-club-de-golf", "santa-maria", "troia", "tpc-treviso-bay", "hibiscus", "valencia-naples", "turtle-bay-fazio-course", "aguirre", "rio-bayamon",
  // December 31: private with no visitor tee times, closed, or the same course listed twice.
  "swinley-forest-golf-club", "new-zealand-golf-club", "golden-eagle", "real-club-de-golf-manises", "sandestin-raven", "higuera", "costa-esuri-golf"]);
/** Only people staying there can play. */
const GUESTS = new Set(["chileno-bay", "costa-palmas", "twin-dolphin", "diamante-oasis", "meldrum-house", "omni-barton-creek-fazio-foothills", "omni-barton-creek-coore-crenshaw", "fields-ranch-east", "horseshoe-bay-ram-rock", "horseshoe-bay-apple-rock", "horseshoe-bay-slick-rock"]);
/** The lowest price of the year, or somebody's ballpark. Not enough to stop calling it a guess. */
const SOFT = /\bfrom['"’]? |['"‘]from|starting from|off-?peak|off-?season|indicative|weak figure|weak\b|not a (confirmed )?peak|may not be the peak|average|looks low|may be old|deeper check|special rate/i;
const NOW_CALLED = { "cabo-del-sol-desert": "Cabo del Sol Golf Course", "grand-coral": "Gran Coyote Golf Riviera Maya", "golf-du-medoc-chateaux": "Cabot Bordeaux, Châteaux", "golf-du-medoc-vignes": "Cabot Bordeaux, Vignes" };
/** Courses groups nearly always play from the next area over, about an hour's drive or less. */
const ALSO = { "st-andrews": ["carnoustie-championship"], "inverness-nairn": ["royal-dornoch"] };
/** Where the group would actually sleep, when the courses' own town isn't it. */
const TOWN = {"barbados": "Holetown", "curacao": "Willemstad", "surrey-and-berkshire-heathland": "Ascot", "harrogate-and-leeds": "Harrogate", "ganton-and-the-yorkshire-coast": "Scarborough", "northumberland-coast": "Alnwick", "nottinghamshire-and-the-east-midlands": "Nottingham", "birmingham-and-the-belfry": "Sutton Coldfield", "south-devon": "Exeter", "hampshire-and-south-downs": "Winchester", "north-cornwall": "Padstow", "gower-and-carmarthen-bay": "Swansea", "conwy-llandudno-and-anglesey": "Llandudno", "north-norfolk-coast": "Hunstanton", "bournemouth-and-poole": "Bournemouth", "cumbria-and-the-solway": "Carlisle", "kerry": "Killarney", "sligo-mayo": "Sligo", "wicklow-wexford": "Wicklow", "galway-connemara": "Galway", "puerto-vallarta-nayarit": "Nuevo Vallarta", "guanacaste": "Tamarindo", "vilamoura-quinta-do-lago": "Vilamoura", "comporta-troia": "Comporta", "eastern-algarve": "Tavira", "porto-north": "Porto", "costa-navarino": "Pylos", "biarritz": "Biarritz", "copenhagen-malmo": "Malmö", "cote-dazur": "Cannes", "provence": "Aix-en-Provence", "lake-garda": "Desenzano del Garda", "paphos": "Paphos", "iceland": "Reykjavik", "normandy": "Deauville", "bordeaux": "Bordeaux", "florence-tuscany": "Florence", "brabant": "Den Bosch", "stockholm": "Stockholm", "karlovy-vary": "Karlovy Vary", "prague": "Prague", "winston-schwerin": "Schwerin", "east-lothian": "North Berwick", "kintyre": "Campbeltown", "dumfries-galloway": "Dumfries", "borders": "Peebles", "arran": "Brodick", "uist": "South Uist", "girona-costa-brava": "Girona", "la-manga-murcia": "La Manga", "tenerife": "Costa Adeje", "jerez-costa-de-la-luz": "Chiclana de la Frontera", "huelva": "El Rompido", "valencia": "Valencia", "barcelona": "Barcelona", "costa-daurada": "Salou", "almeria": "Mojácar", "bilbao-san-sebastian": "San Sebastián", "santander-cantabria": "Santander", "asturias": "Gijón", "rias-baixas": "Sanxenxo", "chattanooga-sewanee": "Chattanooga", "nashville": "Nashville", "maine-coast-lakes": "Portland", "mccall": "McCall", "tulsa": "Tulsa", "central-coast-ca": "Pismo Beach"};
/** Hurricane country. */
const STORMS = new Set(["DO", "PR", "JM", "BB", "BS", "BM", "MX", "TC", "AG"]);
const TAGS = new Set("links ocean desert mountain parkland lake walking beach casino nightlife food breweries value resort city fishing outdoors family remote".split(" "));
/** [lat, lng, needs a connection, city] */
const AIR = {
  PUJ: [18.567, -68.363, 0, "Punta Cana"], MBJ: [18.504, -77.913, 0, "Montego Bay"], BGI: [13.075, -59.492, 1, "Barbados"], SJU: [18.439, -66.002, 0, "San Juan"], BDA: [32.364, -64.679, 0, "Bermuda"], NAS: [25.039, -77.466, 0, "Nassau"], CUR: [12.189, -68.96, 1, "Curacao"],
  SJD: [23.152, -109.721, 0, "Los Cabos"], PVR: [20.68, -105.254, 0, "Puerto Vallarta"], CUN: [21.037, -86.877, 0, "Cancun"], LIR: [10.593, -85.544, 0, "Liberia"],
  YQY: [46.161, -60.048, 1, "Sydney, Nova Scotia"], YYC: [51.114, -114.02, 0, "Calgary"], YVR: [49.194, -123.184, 0, "Vancouver"], YLW: [49.956, -119.378, 1, "Kelowna"], YYG: [46.29, -63.121, 1, "Charlottetown"], YUL: [45.471, -73.741, 0, "Montreal"], YYZ: [43.677, -79.631, 0, "Toronto"], YYJ: [48.647, -123.426, 1, "Victoria"],
  EDI: [55.95, -3.373, 0, "Edinburgh"], GLA: [55.872, -4.433, 1, "Glasgow"], INV: [57.543, -4.048, 1, "Inverness"], ABZ: [57.202, -2.198, 1, "Aberdeen"],
  KIR: [52.181, -9.524, 1, "Kerry"], BFS: [54.658, -6.216, 1, "Belfast"], SNN: [52.702, -8.925, 0, "Shannon"], DUB: [53.421, -6.27, 0, "Dublin"], LDY: [55.043, -7.161, 1, "Derry"], NOC: [53.91, -8.818, 1, "Knock"], ORK: [51.841, -8.491, 1, "Cork"],
  AUA: [12.501, -70.015, 0, "Aruba"], PLS: [21.774, -72.266, 0, "Providenciales"], ANU: [17.137, -61.793, 1, "Antigua"], SDQ: [18.43, -69.669, 0, "Santo Domingo"], POP: [19.758, -70.57, 0, "Puerto Plata"], PTY: [9.071, -79.383, 0, "Panama City"], MZT: [23.161, -106.266, 1, "Mazatlan"], LTO: [25.989, -111.348, 1, "Loreto"], HUX: [15.775, -96.263, 1, "Huatulco"],
  LBA: [53.866, -1.661, 1, "Leeds"], EMA: [52.831, -1.328, 1, "East Midlands"], NCL: [55.038, -1.692, 1, "Newcastle"], BOH: [50.78, -1.842, 1, "Bournemouth"], BHX: [52.454, -1.748, 1, "Birmingham"],
  FNC: [32.698, -16.775, 1, "Madeira"], RAK: [31.607, -8.036, 1, "Marrakech"], AGA: [30.325, -9.413, 1, "Agadir"], LPA: [27.932, -15.387, 1, "Gran Canaria"], MAD: [40.472, -3.561, 0, "Madrid"], BIO: [43.301, -2.911, 1, "Bilbao"], REU: [41.147, 1.167, 1, "Reus"],
  NCE: [43.658, 7.216, 0, "Nice"], MRS: [43.436, 5.215, 1, "Marseille"], FLR: [43.81, 11.205, 1, "Florence"], VAR: [43.232, 27.825, 1, "Varna"], PRG: [50.101, 14.26, 1, "Prague"], EIN: [51.45, 5.374, 1, "Eindhoven"],
  EXT: [50.734, -3.414, 1, "Exeter"], SOU: [50.95, -1.357, 1, "Southampton"], PFO: [34.718, 32.486, 1, "Paphos"], BRU: [50.901, 4.484, 0, "Brussels"], ARN: [59.652, 17.919, 0, "Stockholm"], INN: [47.26, 11.344, 1, "Innsbruck"], GVA: [46.238, 6.109, 0, "Geneva"], BER: [52.367, 13.503, 0, "Berlin"], HAM: [53.63, 9.988, 1, "Hamburg"], HEL: [60.317, 24.963, 0, "Helsinki"],
  LEI: [36.844, -2.37, 1, "Almeria"], FUE: [28.453, -13.864, 1, "Fuerteventura"], SDR: [43.427, -3.82, 1, "Santander"], OVD: [43.564, -6.035, 1, "Asturias"], LCG: [43.302, -8.377, 1, "A Coruna"], VGO: [42.232, -8.627, 1, "Vigo"], BEB: [57.481, -7.363, 1, "Benbecula"],
  LPL: [53.334, -2.85, 1, "Liverpool"], LHR: [51.47, -0.454, 0, "London Heathrow"], LGW: [51.148, -0.19, 0, "London Gatwick"], MAN: [53.354, -2.275, 0, "Manchester"], BRS: [51.383, -2.719, 1, "Bristol"], NQY: [50.441, -4.995, 1, "Newquay"], CWL: [51.397, -3.343, 1, "Cardiff"], NWI: [52.676, 1.283, 1, "Norwich"],
  FAO: [37.014, -7.966, 1, "Faro"], LIS: [38.781, -9.136, 0, "Lisbon"], OPO: [41.248, -8.681, 0, "Porto"], AGP: [36.675, -4.499, 0, "Malaga"], PMI: [39.552, 2.739, 1, "Palma"], GRO: [41.901, 2.761, 1, "Girona"], BCN: [41.297, 2.078, 0, "Barcelona"], ALC: [38.282, -0.558, 1, "Alicante"], RMU: [37.803, -1.125, 1, "Murcia"], TFS: [28.045, -16.573, 1, "Tenerife"], XRY: [36.745, -6.06, 1, "Jerez"], VLC: [39.489, -0.482, 1, "Valencia"],
  AYT: [36.899, 30.801, 1, "Antalya"], KLX: [37.068, 22.026, 1, "Kalamata"], BIQ: [43.468, -1.531, 1, "Biarritz"], AMS: [52.309, 4.764, 0, "Amsterdam"], CPH: [55.618, 12.656, 0, "Copenhagen"], KEF: [63.985, -22.606, 0, "Reykjavik"], CDG: [49.01, 2.548, 0, "Paris"], BOD: [44.828, -0.716, 1, "Bordeaux"], VRN: [45.396, 10.889, 1, "Verona"], LIL: [50.562, 3.089, 1, "Lille"],
};

/** These two border towns are a drive from a US airport. */
const HOME_AIR = new Set(["PHX", "SAN"]);
const near = (n) => (n < 60 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10);
const clean = (s) => (s ?? "").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();
/** "Old Course" alone could be anywhere, so say whose it is. */
const plain = (s) => clean(s).toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "");
const COMMON = new Set("golf club course links the and resort country hotel spa at of de & royal international trust".split(" "));
const fullName = (c) => {
  if (NOW_CALLED[c.key]) return NOW_CALLED[c.key];
  const name = clean(c.name), home = clean(c.facility).split(/ \(|, /)[0], words = plain(home).split(" ").filter((w) => w.length > 2 && !COMMON.has(w));
  return !home || !words.length || words.some((w) => plain(name).includes(w)) ? name : `${home}, ${name}`;
};
const TOWNS = read(`${DIR}towns/towns.json`), PAGES = read(`${DIR}towns/us-pages.json`);
const US_AREA = { Texas: "TX", Montana: "MT", Colorado: "CO", Wyoming: "WY", Idaho: "ID", Oklahoma: "OK", Arkansas: "AR", "New Mexico": "NM", "South Dakota": "SD", California: "CA", Washington: "WA", Hawaii: "HI" };
const HOME_AIRPORTS = new Set([...fs.readFileSync(`${OUT}airports.ts`, "utf8").matchAll(/^  ([A-Z]{3}): \[/gm)].map((m) => m[1]));
const flies = (code) => !!AIR[code] || HOME_AIR.has(code) || HOME_AIRPORTS.has(code);
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const rad = Math.PI / 180, miles = (a, b, c, d) => 3959 * Math.acos(Math.min(1, Math.sin(a * rad) * Math.sin(c * rad) + Math.cos(a * rad) * Math.cos(c * rad) * Math.cos((b - d) * rad)));
const THIS_YEAR = 2026;

/** Areas we already put together by hand. */
const AT_HOME = new Set(["destinations.ts", "moreDestinations.ts"].flatMap((f) => [...fs.readFileSync(OUT + f, "utf8").matchAll(/slug: "([^"]+)"/g)].map((m) => m[1])));

/** Oldest first, and the nightly run always last. */
const ROUNDS = fs.readdirSync(DIR).filter((d) => /^prices/.test(d)).sort((a, b) => (a === "prices-nightly") - (b === "prices-nightly") || (a < b ? -1 : 1));

// 1. Read everything, and work out the best price we have for each course.
const regions = [], everyone = [];
for (const file of fs.readdirSync(DIR).filter((f) => /^[a-z-]+\.json$/.test(f)).sort()) {
  const one = read(DIR + file), rounds = ROUNDS.map((d) => read(`${DIR}${d}/${file}`)).filter(Boolean);
  one.courses.push(...rounds.flatMap((r) => r.newCourses ?? []));
  // Later rounds win, unless they came back empty.
  const best = new Map();
  for (const c of rounds.flatMap((r) => r.courses ?? [])) { const old = best.get(c.key); best.set(c.key, old?.fee && !c.fee && c.open !== "no" ? { ...old, open: c.open } : { ...old, ...c, lat: c.lat || old?.lat, lng: c.lng || old?.lng }); }
  const all = new Map();
  for (const c of one.courses) {
    const k = c.key, q = best.get(k), page = PAGES[k], place = c.country === "US" ? "US" : PLACE[c.country]?.[0];
    if (!place || LEAVE_OUT.has(k) || q?.open === "no" || c.access === "private" || (c.holes ?? 18) < 9) continue;
    if (!c.sources?.length && !q?.feeSource && !page) continue;
    const lat = page?.lat ?? (q?.lat || c.lat || TOWNS[k]?.[0]), lng = page?.lng ?? (q?.lng || c.lng || TOWNS[k]?.[1]);
    if (!lat || !lng) continue;
    // A second-round price wins. If that round looked and found nothing, the first one isn't good enough
    // to stand on, and neither is anything older than 2023. Both still beat a guess.
    const usd = (x) => (x?.fee && USD[x.currency] ? x.fee * USD[x.currency] : 0), sane = (n) => n >= 15 && n <= 1800;
    const from = q?.fee ? q : !q && c.fee && c.sources?.length && !c.sources.every((u) => u.includes("golfforkings")) ? c : null;
    const soft = !!q?.fee && !q.official && SOFT.test(q.note ?? "");
    const solid = from && !soft && sane(usd(from)) && !(from.feeYear && from.feeYear < 2023) ? usd(from) : 0;
    const weak = [q, c].find((x) => sane(usd(x)));
    const grown = weak ? usd(weak) * 1.06 ** Math.max(0, THIS_YEAR - (weak.feeYear || THIS_YEAR)) : 0;
    const item = { k, c, q, page, place, lat, lng, stars: Math.min(5, Math.max(1, c.standout || 2)), short: (c.holes ?? 18) < 18, solid, soft, weak: solid ? 0 : grown };
    all.set(k, item); everyone.push(item);
  }
  regions.push({ list: [...one.areas, ...rounds.flatMap((r) => r.newAreas ?? [])].filter((a) => !SKIP_AREAS.has(a.slug) && !AT_HOME.has(a.slug)), all, tagged: rounds.flatMap((r) => r.courses ?? []) });
}

// 2. A rough guess: what courses this good cost in that country, pulled toward what the neighbors charge.
const PART = { US: "us", CAN: "us", DO: "sun", PR: "sun", JM: "sun", BB: "sun", BM: "sun", BS: "sun", CW: "sun", AW: "sun", TC: "sun", AG: "sun", MX: "sun", CR: "sun", PA: "sun", SCT: "uk", IRL: "uk", ENG: "uk", WAL: "uk", PT: "eu", ES: "eu", EU: "eu" };
function guess(x, near = []) {
  const pool = (test) => everyone.filter((y) => y !== x && y.solid && !y.short && y.stars === x.stars && test(y)).map((y) => y.solid);
  const here = pool((y) => y.place === x.place), wide = here.length >= 4 ? here : pool((y) => PART[y.place] === PART[x.place]);
  const typical = median(wide.length ? wide : pool(() => true));
  const next = near.filter((y) => y !== x && y.solid && !y.short && Math.abs(y.stars - x.stars) <= 1).map((y) => y.solid);
  return (next.length >= 2 ? typical * 0.55 + median(next) * 0.45 : typical) * (x.short ? 0.6 : 1);
}

// 3. Build the areas.
const areas = [], skipped = [], air = new Set(), used = new Set(), todo = [];
const drafts = regions.flatMap(({ list, all, tagged }) => list.flatMap((a) => {
  const p = a.country === "US" ? [US_AREA[a.area] ?? a.area] : PLACE[a.country];
  if (!p) return [];
  const has = [...new Set([...a.courses, ...(ALSO[a.slug] ?? []), ...tagged.filter((c) => c.area === a.slug).map((c) => c.key)])].flatMap((k) => all.get(k) ?? []);
  return [{ a, p, has }];
}));
const taken = new Set(drafts.flatMap((d) => d.has));
// Courses that weren't in anyone's area join the closest one within half an hour or so.
for (const x of everyone) {
  if (taken.has(x)) continue;
  const to = drafts.filter((d) => d.p[0] === x.place && d.has.length >= 2 && flies(d.a.airport)).map((d) => ({ d, m: miles(x.lat, x.lng, median(d.has.map((y) => y.lat)), median(d.has.map((y) => y.lng))) })).sort((m, n) => m.m - n.m)[0];
  if (to && to.m <= 25) { to.d.has.push(x); taken.add(x); }
}
for (const { a, p, has } of drafts) {
  const courses = has.map((x) => {
    const rough = !x.solid, fee = near(x.solid || Math.max(x.short ? 25 : 40, x.soft ? Math.max(x.weak, guess(x, has)) : x.weak || guess(x, has)));
    return { x, id: x.page?.id ?? `w:${x.k}`, name: fullName(x.c), rank: null, stars: x.stars, lat: +x.lat.toFixed(3), lng: +x.lng.toFixed(3), fee, est: rough || !x.q?.official, ...(rough ? { rough: true } : {}), guest: !!x.c.guestOnly || GUESTS.has(x.k), ...(!x.page && /^https:\/\//.test(x.c.website ?? "") ? { url: x.c.website } : {}) };
  }).sort((m, n) => n.stars - m.stars || +!!m.rough - +!!n.rough || n.fee - m.fee).slice(0, 40);
  if (!flies(a.airport) || courses.length < 3) { skipped.push(`${a.slug} (${courses.length}${flies(a.airport) ? "" : `, no airport ${a.airport}`})`); continue; }
  if (AIR[a.airport]) air.add(a.airport);
  for (const c of courses) { used.add(c.x); if (c.rough) todo.push([a.slug, c.name, c.x.c.country, c.fee, c.x.weak ? "old or unconfirmed price" : "guess from similar courses", c.x.c.website ?? "", c.stars]); }
  const abroad = a.country === "US" ? {} : { abroad: { country: p[1], know: KNOW[a.slug] ?? p[2], ...(STORMS.has(p[0]) ? { storms: true } : {}) } };
  // The town to search for a place to stay: where the courses people come for are.
  const towns = new Map();
  for (const { x, stars } of courses) { const t = clean(x.c.city).split(/[,(/]| near /)[0].trim(); if (t) towns.set(t, (towns.get(t) ?? 0) + stars ** 2); }
  const town = TOWN[a.slug] ?? [...towns].sort((m, n) => n[1] - m[1])[0]?.[0];
  areas.push({ slug: a.slug, name: clean(a.name), town, area: clean(a.area || a.name).split(/[/,]/)[0].trim(), state: p[0], lodging: Math.min(4, Math.max(1, a.lodging || 3)), season: SEASON[a.slug] ?? a.season, stay: clean(a.stay), airport: a.airport, airportMin: a.airportMin, tags: a.tags.filter((t) => TAGS.has(t)).slice(0, 5), courses: courses.map((c) => ({ ...c, x: undefined })), ...abroad });
}
const dupes = areas.map((a) => a.slug).filter((s, i, xs) => xs.indexOf(s) !== i);
if (dupes.length) throw new Error(`Same area twice: ${dupes}`);
const js = (o) => JSON.stringify(o);
const cell = (v) => `"${String(v).replaceAll('"', '""')}"`;
fs.writeFileSync(`${DIR}needs-price.csv`, [["area", "course", "country", "our rough price (USD)", "where the guess came from", "website", "stars"], ...todo.sort((m, n) => n[6] - m[6] || (m[0] < n[0] ? -1 : 1))].map((row) => row.map(cell).join(",")).join("\n") + "\n");
fs.writeFileSync(`${OUT}worldDestinations.ts`, `import type { Destination } from "./types";\n\n// Made by src/scripts/build-trip-areas.mjs from research/courses. Don't edit by hand.\n// Fees are peak-season ballparks in USD. est: true means the price didn't come from the course's own site. rough: true means we're guessing.\nexport const WORLD_DESTINATIONS: Destination[] = [\n${areas.map((a) => { const { courses, ...rest } = a; return `  { ...${js(rest)}, courses: [\n${courses.map((c) => `    ${js(c)},`).join("\n")}\n  ] },`; }).join("\n")}\n];\n`.replace(/"season":\[(\d+),(\d+)\]/g, '"season":[$1,$2]'));
fs.writeFileSync(`${OUT}worldAirports.ts`, `// Made by src/scripts/build-trip-areas.mjs. [lat, lng, needs a connection, city]\nexport const WORLD_AIRPORTS: Record<string, readonly [number, number, 0 | 1, string]> = {\n${[...air].sort().map((k) => `  ${k}: ${js(AIR[k])},`).join("\n")}\n};\n`);
fs.writeFileSync(`${OUT}worldTags.ts`, `// Made by src/scripts/build-trip-areas.mjs. Tags only, so the browser doesn't load every course.\nexport const WORLD_TAGS: Record<string, string[]> = {\n${areas.map((a) => `  ${js(a.slug)}: ${js(a.tags)},`).join("\n")}\n};\n`);
const flat = areas.flatMap((a) => a.courses), rough = flat.filter((c) => c.rough);
console.log(`${areas.length} areas (${areas.filter((a) => a.abroad).length} abroad), ${new Set(flat.map((c) => c.id)).size} courses, ${rough.length} rough prices, ${flat.filter((c) => !c.est).length} from the course itself`);
// How good is a guess? Hide each price we do know, guess it, and compare.
const off = drafts.flatMap(({ has }) => has.filter((x) => x.solid && !x.short).map((x) => Math.abs(guess(x, has) - x.solid) / x.solid)).sort((m, n) => m - n);
console.log(`Guesses miss by ${Math.round(median(off) * 100)}% on a typical course, ${Math.round(off[Math.floor(off.length * 0.8)] * 100)}% or less on 8 in 10`);
console.log("new or changed:", areas.map((a) => `${a.slug} ${a.courses.length}`).join(", "));
console.log("skipped:", skipped.join(", "));
const left = everyone.filter((x) => !used.has(x) && x.place !== "US");
console.log(`${left.length} abroad with nowhere to go:`, left.map((x) => `${x.k} ${x.c.country}`).join(", "));
