import { COURSE_PHOTOS } from "./coursePhotos";
import type { TripCourse } from "./types";

const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/tour-it-photos/`;
export const photoUrl = (path: string) => BASE + path;

export type Photo = { path: string; name: string; where: string };

/** Big, sharp shots for full-screen use. Captions name the course in the photo. */
export const HERO = {
  paynes: { path: "course-images/c315c05b-57ac-4a36-8c1b-08c615384a9b-cover.jpg", name: "Payne's Valley", where: "Missouri" },
  rams: { path: "course-images/aa8c0117-c491-423f-9665-7a132f08f5d2-cover.jpg", name: "Rams Hill", where: "California" },
  tobacco: { path: "course-images/8292a39f-5bf2-4f92-8ed2-1f7cf770d8fd-cover.jpg", name: "Tobacco Road", where: "North Carolina" },
  streamsong: { path: "course-images/3af1f0ca-7343-4300-bb54-2df13d62d8b1-cover.jpg", name: "Streamsong Black", where: "Florida" },
  kapalua: { path: "course-images/53dfb968-7c0c-4b8d-aea8-73f5bafe4a88-cover.jpg", name: "Kapalua, Plantation Course", where: "Maui" },
  kiawah: { path: "covers/a3edabfe-b2d6-4343-a309-4ae71f178e1b/1774766228663.jpeg", name: "Kiawah, Ocean Course", where: "South Carolina" },
  edgewood: { path: "course-images/321da61a-4710-4571-bf4a-d39219886276-cover.jpg", name: "Edgewood Tahoe", where: "Nevada" },
  maunakea: { path: "course-images/mauna-kea-golf-course--cover.jpg", name: "Mauna Kea", where: "Hawaii" },
  chambers: { path: "covers/56fb44ef-db2f-424c-8f4c-06908a65edce/1779538692923.png", name: "Chambers Bay", where: "Washington" },
} satisfies Record<string, Photo>;

/** The slideshow while the trips are being picked. */
export const SLIDES: Photo[] = [HERO.kapalua, HERO.paynes, HERO.kiawah, HERO.streamsong, HERO.maunakea, HERO.tobacco, HERO.rams, HERO.edgewood];

/** The best-known course on the trip that we have a photo of. */
export function tripPhoto(courses: Pick<TripCourse, "id" | "name" | "rank">[]): { path: string; name: string } | null {
  const c = [...courses].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999)).find((x) => COURSE_PHOTOS[x.id]);
  return c ? { path: COURSE_PHOTOS[c.id], name: c.name } : null;
}
