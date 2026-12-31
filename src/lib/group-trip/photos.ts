import { COURSE_PHOTOS } from "./coursePhotos";
import { PLACE_PHOTOS } from "./placePhotos";
import type { TripCourse } from "./types";

const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/tour-it-photos/`;
/** Paths that start with a slash are in /public. The rest are in our photo storage. */
export const photoUrl = (path: string) => (path.startsWith("/") ? path : BASE + path);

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

/** Stand-in when none of a trip's own courses has a photo. */
const NEARBY: Record<string, { path: string; name: string }> = {
  "bandon-dunes-marathon": { path: "covers/32c84c00-04e7-4303-af18-aafab244b837/1780778273864.jpeg", name: "Pacific Dunes" },
  "big-cedar-ozarks": { path: "course-images/a34c08c5-a2d2-4dff-9918-139534068fb0-cover.jpg", name: "Ozarks National Golf Course" },
  "big-island-golf": { path: "course-images/mauna-kea-golf-course--cover.jpg", name: "Mauna Kea Golf Course" },
  "biloxi-gulf-coast-casino": { path: "course-images/cdfa7784-cfc6-4c46-a51d-e7b319164843-cover.jpg", name: "Fallen Oak Golf Course" },
  "cape-cod-loop": { path: "course-images/pinehills-golf-club--cover.jpg", name: "Pinehills Golf Club" },
  "central-oregon-bend": { path: "course-images/c8009a10-40e9-41fe-820a-d3fc81f6085e-cover.jpg", name: "Tetherow Golf Club" },
  "chicago-publics": { path: "course-images/harborside-international-golf-center--cover.jpg", name: "Harborside International Golf Center (Starboard)" },
  "coastal-carolina-public": { path: "covers/a3edabfe-b2d6-4343-a309-4ae71f178e1b/1774766228663.jpeg", name: "Kiawah Island Golf Resort - The Ocean Course" },
  "colorado-rockies-loop": { path: "course-images/b9d9b5b3-59e4-4ba3-ae30-552d271fffda-cover.jpg", name: "Red Sky Ranch, Tom Fazio Course" },
  "greenbrier-stretch": { path: "course-images/f035e2f5-19f3-451e-b916-aaf21f3e1ab3-cover.jpg", name: "Greenbrier, The Old White TPC" },
  "hilton-head-lowcountry": { path: "course-images/d3d78ea9-cf4a-487b-ba6d-2b6ee6af8008-cover.jpg", name: "Harbour Town Golf Links" },
  "kentucky-bourbon-trail": { path: "course-images/kearney-hill-golf-links--cover.jpg", name: "Kearney Hill Golf Links" },
  "lake-of-the-ozarks": { path: "course-images/old-kinderhook-resort-golf-club-spa--cover.jpg", name: "Old Kinderhook Resort, Golf, Club & Spa" },
  "long-island-loop": { path: "covers/ceb95a05-d039-4f2d-ae01-6bdd954d00c1/1774765880086.jpeg", name: "Bethpage Black" },
  "maui-trade-winds": { path: "course-images/4385e725-1068-4dca-a6c7-4bb856d7f7cd-cover.jpg", name: "The Challenge at Manele" },
  "mesquite-wolf-creek": { path: "course-images/2a98c2b6-2527-4083-9d75-91c303821976-cover.jpg", name: "Sand Hollow Resort" },
  "monterey-coast": { path: "course-images/b2d7acf5-7186-4edd-bcee-8def174a0d01-cover.jpg", name: "Pebble Beach Golf Links" },
  "myrtle-beach-classic": { path: "course-images/caledonia-golf-fish-club--cover.jpg", name: "Caledonia Golf & Fish Club" },
  "napa-sonoma-wine": { path: "course-images/1ec5d71a-bd1e-4768-8387-aaf91b7dafb8-cover.jpg", name: "Yocha Dehe Golf Club" },
  "nc-sandhills-architecture": { path: "course-images/c50c2fa3-7360-4510-82d2-ad91894d1a1b-cover.jpg", name: "Pinehurst No. 2" },
  "nebraska-sandhills": { path: "course-images/0da8b1ed-ddb5-481c-bb6f-85152baa2863-cover.jpg", name: "The Prairie Club" },
  "northern-michigan-loop": { path: "course-images/6d5209fc-0c4c-451b-bb4a-4a0b81198c7b-cover.jpg", name: "Forest Dunes Golf Resort" },
  "orlando-family-sampler": { path: "course-images/bay-hill-golf-club--cover.jpg", name: "Bay Hill Golf Club" },
  "palm-springs-warmup": { path: "course-images/e2569f38-ac05-4f33-be3b-c9fb0a4d5fc4-cover.jpg", name: "TPC Stadium Golf Course (PGA West)" },
  "park-city-altitude": { path: "course-images/thanksgiving-point-golf-club--cover.jpg", name: "Thanksgiving Point Golf Club" },
  "pinehurst-pilgrimage": { path: "course-images/c50c2fa3-7360-4510-82d2-ad91894d1a1b-cover.jpg", name: "Pinehurst No. 2" },
  "san-diego-coastal": { path: "course-images/a4f292fc-6000-423b-a6d6-5e9c00e72d5f-cover.jpg", name: "Torrey Pines South Course" },
  "scottsdale-desert-run": { path: "course-images/quintero-golf-club--cover.jpg", name: "Quintero Golf Club" },
  "streamsong-experience": { path: "course-images/85d5d80b-2686-4195-ad5f-fe746c42673b-cover.jpg", name: "Streamsong Red Course" },
  "tahoe-summer": { path: "course-images/321da61a-4710-4571-bf4a-d39219886276-cover.jpg", name: "Edgewood Tahoe Golf Course" },
  "tampa-bay-sampler": { path: "course-images/eee8127e-8497-4b60-adee-588f6f711277-cover.jpg", name: "Cabot Citrus Farms - Karoo" },
  "tucson-desert": { path: "course-images/arizona-national-golf-club--cover.jpg", name: "Arizona National Golf Club" },
  "vegas-strip-stretch": { path: "course-images/b708e3ba-702c-4f3f-b687-b7fcc3578949-cover.jpg", name: "Shadow Creek Golf Course" },
  "vermont-fall-foliage": { path: "course-images/rutland-country-club--cover.jpg", name: "Rutland Country Club" },
  "williamsburg-historic": { path: "course-images/0176bb8f-fd35-4ead-951b-d5220d6098dc-cover.jpg", name: "Golden Horseshoe Golf Club Gold Course" },
  "wisconsin-sand": { path: "course-images/574fa1d5-59c2-4e56-a81e-05dda82ca573-cover.jpg", name: "Sand Valley Golf Resort" },
};

/** The best-known course on the trip that we have a photo of, or one close by. */
export function tripPhoto(slug: string, courses: Pick<TripCourse, "id" | "name" | "rank">[]): { path: string; name: string } | null {
  const c = [...courses].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999)).find((x) => COURSE_PHOTOS[x.id]);
  if (c) return { path: COURSE_PHOTOS[c.id], name: c.name };
  if (PLACE_PHOTOS[slug]) return { path: `/trips/${slug}.webp`, name: PLACE_PHOTOS[slug].shows };
  return NEARBY[slug] ? { path: NEARBY[slug].path, name: `${NEARBY[slug].name}, nearby` } : null;
}
