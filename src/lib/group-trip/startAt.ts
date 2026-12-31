import { HERO, tripPhoto } from "./photos";
import type { Answers } from "./types";

/** Places on the front page. Tapping one opens the planner with it filled in. */
export type StartAt = { key: string; name: string; where: string; photo: string; trip: string; answers: Answers };
const near = (slug: string) => tripPhoto(slug, [])!.path;
export const START_AT: StartAt[] = [
  { key: "st-andrews", name: "St Andrews", where: "Scotland", photo: near("st-andrews"), trip: "St Andrews trip", answers: { mustPlay: "St Andrews Links, Old Course", abroad: ["Scotland"] } },
  { key: "pinehurst", name: "Pinehurst", where: "North Carolina", photo: near("pinehurst-pilgrimage"), trip: "Pinehurst trip", answers: { mustPlay: "Pinehurst No. 2" } },
  { key: "bandon", name: "Bandon Dunes", where: "Oregon", photo: near("bandon-dunes-marathon"), trip: "Bandon trip", answers: { mustPlay: "Pacific Dunes" } },
  { key: "casa-de-campo", name: "Casa de Campo", where: "Dominican Republic", photo: near("casa-de-campo"), trip: "Dominican trip", answers: { mustPlay: "Teeth of the Dog", abroad: ["Caribbean"] } },
  { key: "ozarks", name: "Big Cedar and the Ozarks", where: "Missouri", photo: HERO.paynes.path, trip: "Ozarks trip", answers: { mustPlay: "Payne's Valley" } },
  { key: "streamsong", name: "Streamsong", where: "Florida", photo: HERO.streamsong.path, trip: "Streamsong trip", answers: { mustPlay: "Streamsong Black" } },
];
