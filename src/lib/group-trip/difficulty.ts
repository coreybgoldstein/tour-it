import type { Answers, TripCourse } from "./types";

// How hard the courses in our trip areas play. Slope is the official number for
// how much tougher a course is for an average golfer than a scratch one. 113 is
// average. A big course stays in the trip whoever's coming. We just say it plays
// tough and offer an easier one.

/** First 8 characters of the course id: [slope from the tees nearest 6,300 yards, slope from the back]. From our own tee data, January 2027. */
const SLOPE: Record<string, [number, number]> = {"00e31d6c":[125,131],"0176bb8f":[134,140],"01e39302":[134,134],"02cc9821":[133,139],"02ea3a1d":[127,127],"043c8047":[124,133],"04c9a0d3":[135,141],"053e3a9b":[126,126],"07dc7133":[141,146],"0a4d5dbf":[129,138],"0c8f8f3a":[142,153],"0da8b1ed":[111,129],"0e361c6c":[129,129],"11a05161":[132,134],"12431df6":[135,138],"13c0d11a":[119,126],"13ed6e19":[125,125],"18ace8b0":[131,134],"1c7cf6d9":[126,140],"1e57dd31":[135,140],"1e7c4018":[132,137],"1ec5d71a":[131,144],"1f7348ef":[128,135],"1f7e86ee":[127,133],"1ff5e051":[133,145],"21b878e4":[128,134],"221690eb":[132,136],"226f856b":[129,136],"228ddc7e":[128,128],"23785f48":[123,133],"23f4c342":[121,121],"26876227":[135,143],"274bcfb3":[130,137],"27b7c5ac":[130,132],"2828072a":[128,128],"2a06869f":[143,143],"2a52a679":[111,111],"2a98c2b6":[113,126],"2e1399ba":[133,136],"2e90baa1":[129,151],"2ec0c30e":[117,117],"2ecaef68":[130,144],"2f27785a":[127,127],"2fdf52c8":[126,139],"312a6a9c":[127,129],"317d7a3f":[130,142],"321da61a":[134,145],"336ef938":[134,142],"337b71f5":[131,144],"37bc91e6":[130,141],"38e413cb":[133,133],"3996132a":[127,135],"3b749cc7":[128,138],"3d95bbd5":[134,140],"3e195c18":[132,136],"400ef0e2":[132,132],"40128d47":[129,129],"4029a6e8":[130,136],"425fe9f4":[127,127],"42aba40d":[109,109],"448289a9":[133,151],"46d74396":[141,141],"49d6ae55":[122,125],"4c2b78f1":[132,138],"4d879f5e":[125,128],"4f684e81":[125,125],"501cd8d7":[133,138],"53dfb968":[134,144],"546c4c4e":[132,137],"5639cd17":[136,136],"56fb44ef":[119,119],"57fd78ad":[137,152],"59796389":[123,123],"5adf5169":[130,130],"5b559522":[130,135],"5b669a70":[128,130],"606abdb6":[134,144],"61a4668d":[131,138],"634a4147":[130,130],"68a539bf":[124,124],"6a9c59a3":[127,138],"6b71df7e":[130,141],"6c78220e":[128,135],"6dad3918":[140,140],"6ff4d897":[131,131],"700c5e1f":[123,126],"7205badd":[130,130],"7328fbce":[136,153],"74051d66":[141,141],"75b8a19a":[129,129],"799e691f":[136,146],"7b5cedcc":[125,129],"7bca915e":[130,134],"7ebb7341":[140,140],"81744ab7":[133,138],"83412a1e":[127,129],"863c0587":[130,141],"87b39936":[124,136],"89e223ee":[132,132],"8e162b0e":[134,151],"8e19770b":[134,139],"8ed15baf":[129,135],"90a1c0a0":[126,128],"910b714d":[125,133],"93d03e3f":[131,134],"95cfb249":[127,133],"98bb7048":[130,135],"9d0875df":[120,141],"9ee4bbf2":[121,126],"a34c08c5":[125,125],"a3e5c70b":[134,141],"a4536030":[135,135],"a6f89066":[143,154],"a77984d2":[126,126],"aa8c0117":[133,141],"ab5197f9":[127,133],"add24a40":[128,147],"b2d7acf5":[137,144],"b476e399":[137,137],"b8d3c381":[132,137],"bc916bc7":[134,134],"c3305d68":[112,112],"c3dc5787":[125,134],"c42131ac":[119,119],"c496b525":[144,144],"c50c2fa3":[126,133],"c64415cc":[126,135],"c8009a10":[145,145],"cd34cf5f":[123,130],"cd8e7182":[121,129],"cdb699ed":[133,138],"ceb95a05":[148,155],"d036dbe6":[134,146],"d0b11d51":[131,147],"d32ff059":[127,127],"d4a339a8":[128,131],"d4dfe0af":[123,123],"d60c5a3f":[133,137],"d77234a3":[134,139],"d7dc5f33":[130,139],"d98022da":[118,124],"daa314cf":[139,143],"ddda8b2e":[129,137],"de175163":[134,140],"e12f7f0b":[121,128],"e25ccd8e":[125,131],"e2b9973a":[123,134],"e2c3bf39":[122,130],"e2d61859":[121,121],"e5dc080f":[132,132],"e6b71e32":[126,126],"e7d8259a":[134,140],"e9dac03a":[137,139],"e9dc35b9":[139,139],"eebc5f60":[120,123],"ef908bca":[140,147],"f00e19bc":[127,129],"f2031e3b":[138,148],"f37ccf76":[132,140],"f59f8627":[136,140],"f61131ff":[137,137],"f7300d33":[133,143],"f86e8ab4":[124,134],"f8d0d657":[125,135],"fb15840d":[144,144],"fdc31d26":[131,135],"fefe1698":[135,142],"ff3bfd32":[135,144]};

/** Famously hard courses we have no slope for. This goes by reputation, so keep it to ones nobody would argue with. */
const KNOWN_TOUGH = new Set([
  "a4f292fc", // Torrey Pines South
  "647bbdcd", // Kiawah, Ocean Course
  "e2569f38", // PGA West, Stadium Course
  "a8f6f7de", // Erin Hills
  "8292a39f", // Tobacco Road
  "6b4cce70", // TPC San Antonio, Oaks Course
  "w:carnoustie-championship", "w:muirfield", "w:royal-troon-old", "w:turnberry-ailsa", "w:royal-st-georges-golf-club", "w:royal-lytham-and-st-annes-golf-club",
  "w:royal-county-down", "w:royal-portrush-dunluce", "w:portmarnock", "w:tralee", "w:waterville", "w:ballybunion-old", "w:old-head", "w:ballyliffin-glashedy",
  "w:real-club-valderrama", "w:camiral-stadium-course", "w:bro-hof-stadium",
]);

const TOUGH = 135, TOUGH_BACK = 145;
/** An easier course has to be this far below it, or at most this hard when the tough one has no number. */
const EASIER_BY = 6, EASIER = 130;

const idOf = (c: TripCourse) => (c.id.startsWith("w:") ? c.id : c.id.slice(0, 8));
export const slopeOf = (c: TripCourse) => SLOPE[idOf(c)]?.[0] ?? null;
/** People book the trip for this one. */
export const isMarquee = (c: TripCourse) => !!c.rank || (c.stars ?? 0) >= 4;
export const playsTough = (c: TripCourse) => { const s = SLOPE[idOf(c)]; return KNOWN_TOUGH.has(idOf(c)) || (!!s && (s[0] >= TOUGH || s[1] >= TOUGH_BACK)); };

/** Anyone coming who'd have a long day on a hard course. */
export const wantsEasier = (a: Answers) => Array.isArray(a.level) && a.level.some((x) => x === "High handicaps" || x === "New to golf");

/** True when the numbers say `b` is easier than `a`. */
export function easierThan(b: TripCourse, a: TripCourse) {
  const sb = slopeOf(b), sa = slopeOf(a);
  if (sb == null || playsTough(b)) return false;
  return sa == null || KNOWN_TOUGH.has(idOf(a)) ? sb <= EASIER : sb <= sa - EASIER_BY;
}
