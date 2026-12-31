// Made by src/scripts/add-trip-photos.py. Every one is free to use with credit, and the credits are on /plan/photos.
export type PlacePhoto = { shows: string; by: string; license: string; licenseUrl: string; page: string };
/** By destination. The file is /trips/<slug>.webp */
export const PLACE_PHOTOS: Record<string, PlacePhoto> = {
  "casa-de-campo": { shows: "Teeth of the Dog, Casa de Campo", by: "Baybay1901", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:CasaDeCampo-TeethOfTheDog.jpg" },
  "gower-and-carmarthen-bay": { shows: "Three Cliffs Bay, Gower", by: "Keith Lawson 11", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Beautiful_Three_Cliffs_Bay,_Gower_Peninsula_Wales.jpg" },
  "harrogate-and-leeds": { shows: "Knaresborough Viaduct, River Nidd", by: "TJBlackwell", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Knaresborough_Viaduct_from_River_Nidd.jpg" },
  "sandwich-and-deal": { shows: "Royal St George's links, Sandwich", by: "Jim Osley", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0", page: "https://commons.wikimedia.org/wiki/File:Sandwich_,_Royal_St_George_golf_links_-_geograph.org.uk_-_7171971.jpg" },
  "st-andrews": { shows: "Swilcan Bridge, Old Course", by: "Optograph", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:R%26A_Clubhouse,_Old_Course,_Swilcan_Burn_bridge.jpg" },
};
