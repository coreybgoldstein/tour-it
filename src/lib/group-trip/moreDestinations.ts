import type { Destination } from "./types";

// Home trip areas added by Theegala's crew, December 2026. Research and sources are in research/courses.
// ids starting with w: are courses that aren't in our course pages as their own entry yet.
export const MORE_DESTINATIONS: Destination[] = [
  { slug: "kohler-erin-hills", name: "Kohler and Erin Hills", area: "Eastern Wisconsin", state: "WI", lodging: 4, season: [6,9], stay: "The American Club or a rental near Kohler", airport: "MKE", airportMin: 55, tags: ["links","resort","walking","breweries"], courses: [
    { id: "57fd78ad-c8a9-4a83-9b67-210522988225", name: "Whistling Straits", rank: 65, lat: 43.85, lng: -87.735, fee: 645, est: false, guest: false},
    { id: "a8f6f7de-421f-4693-94af-78f6efd27150", name: "Erin Hills", rank: null, stars: 5, lat: 43.245, lng: -88.402, fee: 555, est: false, guest: false },
    { id: "37bc91e6-3741-48dd-b7b9-aa2533578b9c", name: "Blackwolf Run, River Course", rank: null, stars: 5, lat: 43.728, lng: -87.775, fee: 450, est: true, guest: false },
    { id: "w:whistling-straits-irish", name: "Whistling Straits, Irish Course", rank: null, stars: 3, lat: 43.85, lng: -87.74, fee: 290, est: true, guest: false },
  ] },
  { slug: "rtj-trail-birmingham", name: "Birmingham and the RTJ Trail", area: "Alabama", state: "AL", lodging: 2, season: [3,6], stay: "Renaissance Ross Bridge resort or downtown Birmingham", airport: "BHM", airportMin: 25, tags: ["value","parkland","food","resort"], courses: [
    { id: "3575897c-43d7-4db5-b3a4-150461857477", name: "RTJ Ross Bridge", rank: null, stars: 4, lat: 33.39, lng: -86.878, fee: 115, est: false, guest: false },
    { id: "e5dd2b6b-7dd7-4f85-ab2d-8d3c8e68c0d1", name: "RTJ Oxmoor Valley", rank: null, stars: 3, lat: 33.417, lng: -86.88, fee: 65, est: false, guest: false },
    { id: "d0b11d51-e9ef-4d05-81f1-4679f0c7577a", name: "RTJ Silver Lakes", rank: null, stars: 3, lat: 33.88, lng: -85.928, fee: 60, est: false, guest: false },
  ] },
  { slug: "rtj-trail-montgomery", name: "Capitol Hill and Grand National", area: "Alabama", state: "AL", lodging: 2, season: [3,6], stay: "Prattville, Montgomery or Opelika hotels", airport: "MGM", airportMin: 25, tags: ["value","parkland","resort"], courses: [
    { id: "2a412092-5a01-4e96-9151-20db268d4562", name: "RTJ Grand National", rank: null, stars: 4, lat: 32.68, lng: -85.422, fee: 65, est: false, guest: false },
    { id: "w:rtj-capitol-hill", name: "RTJ Capitol Hill", rank: null, stars: 4, lat: 32.43, lng: -86.44, fee: 65, est: false, guest: false, url: "https://rtjgolf.com" },
    { id: "01e39302-ff84-47f5-a991-00173c5b512c", name: "RTJ Cambrian Ridge", rank: null, stars: 3, lat: 31.897, lng: -86.685, fee: 60, est: false, guest: false },
  ] },
  { slug: "french-lick", name: "French Lick", area: "Southern Indiana", state: "IN", lodging: 3, season: [5,10], stay: "French Lick Springs or West Baden Springs hotel", airport: "SDF", airportMin: 75, tags: ["resort","casino","parkland"], courses: [
    { id: "8e162b0e-4df0-4f3a-883a-50e7edf41834", name: "French Lick, Pete Dye Course", rank: null, stars: 5, lat: 38.572, lng: -86.635, fee: 500, est: false, guest: false },
    { id: "w:french-lick-donald-ross", name: "French Lick, Donald Ross Course", rank: null, stars: 4, lat: 38.53, lng: -86.63, fee: 185, est: false, guest: false, url: "https://www.frenchlick.com/golf/rates" },
    { id: "w:french-lick-sand-creek", name: "Sand Creek Course", rank: null, stars: 2, lat: 38.55, lng: -86.62, fee: 50, est: false, guest: false, url: "https://www.frenchlick.com/golf/rates" },
  ] },
  { slug: "brainerd-lakes", name: "Brainerd Lakes", area: "Northern Minnesota", state: "MN", lodging: 2, season: [6,9], stay: "Grand View Lodge, Madden's or Cragun's", airport: "MSP", airportMin: 150, tags: ["resort","lake","family","value"], courses: [
    { id: "317d7a3f-8a3b-40eb-8940-afc235f5d8a4", name: "Deacon's Lodge", rank: null, stars: 4, lat: 46.609, lng: -94.198, fee: 160, est: true, guest: false },
    { id: "43c72348-ccf7-4770-8c59-c8fc88ec8db4", name: "The Classic at Madden's", rank: null, stars: 4, lat: 46.378, lng: -94.354, fee: 150, est: true, guest: false },
    { id: "w:grand-view-pines", name: "The Pines at Grand View Lodge", rank: null, stars: 3, lat: 46.48, lng: -94.32, fee: 140, est: true, guest: false },
  ] },
  { slug: "jekyll-island", name: "Jekyll Island", area: "Georgia Coast", state: "GA", lodging: 2, season: [3,5], stay: "Jekyll Island hotels, or a rental on St. Simons", airport: "JAX", airportMin: 65, tags: ["ocean","beach","family","value"], courses: [
    { id: "w:jekyll-great-dunes", name: "Jekyll Island, Great Dunes", rank: null, stars: 4, lat: 31.06, lng: -81.42, fee: 135, est: true, guest: false },
    { id: "9ee4bbf2-6b1d-4f5c-9ee6-dc1a5d2b8446", name: "Jekyll Island, Pine Lakes", rank: null, stars: 3, lat: 31.068, lng: -81.414, fee: 95, est: true, guest: false },
    { id: "w:jekyll-indian-mound", name: "Jekyll Island, Indian Mound", rank: null, stars: 2, lat: 31.07, lng: -81.42, fee: 75, est: true, guest: false },
  ] },
  { slug: "ocean-city-md", name: "Ocean City", area: "Maryland Shore", state: "MD", lodging: 2, season: [5,10], stay: "Oceanfront condos or hotels", airport: "SBY", airportMin: 35, tags: ["beach","ocean","value","nightlife"], courses: [
    { id: "fefe1698-3050-4e03-8de0-1944506b8ab9", name: "The Links at Lighthouse Sound", rank: null, stars: 4, lat: 38.407, lng: -75.11, fee: 110, est: true, guest: false },
    { id: "f33f60d3-3b81-4320-a853-c6d73b290195", name: "Rum Pointe Seaside Golf Links", rank: null, stars: 4, lat: 38.246, lng: -75.164, fee: 120, est: true, guest: false },
    { id: "4c2b78f1-c484-4fef-9f59-aef2d6808498", name: "GlenRiddle Golf Club", rank: null, stars: 3, lat: 38.346, lng: -75.148, fee: 105, est: true, guest: false },
    { id: "a77984d2-b099-46d1-94a8-3b94602b3d48", name: "Eagle's Landing Golf Course", rank: null, stars: 3, lat: 38.305, lng: -75.128, fee: 90, est: true, guest: false },
  ] },
  { slug: "albuquerque", name: "Albuquerque High Desert", area: "New Mexico", state: "NM", lodging: 2, season: [4,10], stay: "Tamaya or Sandia casino resort", airport: "ABQ", airportMin: 30, tags: ["desert","mountain","casino","value"], courses: [
    { id: "182d9238-d951-4f96-8d59-e69a82349ea2", name: "Paa-Ko Ridge Golf Club", rank: null, stars: 4, lat: 35.206, lng: -106.322, fee: 150, est: true, guest: false },
    { id: "7ebb7341-a84f-4f26-9c8b-14d053d6e7ed", name: "Twin Warriors Golf Club", rank: null, stars: 4, lat: 35.354, lng: -106.548, fee: 110, est: true, guest: false },
    { id: "83412a1e-a90a-470e-b572-464442482e08", name: "Santa Ana Golf Course", rank: null, stars: 3, lat: 35.335, lng: -106.56, fee: 70, est: true, guest: false },
  ] },
  { slug: "kauai", name: "Kauai", area: "Kauai", state: "HI", lodging: 4, season: [4,10], stay: "Poipu or Princeville resorts and condos", airport: "LIH", airportMin: 35, tags: ["ocean","beach","resort","outdoors"], courses: [
    { id: "98bb7048-3d25-488d-8223-963d73bb50dd", name: "Princeville Makai Golf Club", rank: null, stars: 5, lat: 22.22, lng: -159.482, fee: 375, est: true, guest: false },
    { id: "00e31d6c-6ebd-494d-bca1-f20d77c9b09d", name: "Poipu Bay Golf Course", rank: null, stars: 4, lat: 21.881, lng: -159.431, fee: 300, est: false, guest: false },
    { id: "ed6752e0-4d4b-463f-81ca-65c5d3cd81b2", name: "Ocean Course at Hokuala", rank: null, stars: 4, lat: 21.965, lng: -159.346, fee: 300, est: true, guest: false },
    { id: "312a6a9c-6142-4eac-b9ba-0b702b1a08ef", name: "Wailua Golf Course", rank: null, stars: 3, lat: 22.024, lng: -159.34, fee: 100, est: false, guest: false },
    { id: "425fe9f4-6439-406f-99cb-3f231ab753f2", name: "Kiahuna Golf Club", rank: null, stars: 2, lat: 21.888, lng: -159.462, fee: 125, est: true, guest: false },
  ] },
  { slug: "oahu", name: "Oahu", area: "Oahu", state: "HI", lodging: 3, season: [4,10], stay: "Waikiki or Ko Olina", airport: "HNL", airportMin: 30, tags: ["ocean","beach","nightlife","resort"], courses: [
    { id: "w:turtle-bay-palmer-course", name: "Turtle Bay, Palmer Course", rank: null, stars: 4, lat: 21.7, lng: -157.995, fee: 340, est: true, guest: false },
    { id: "cdb699ed-a0fc-44fb-a8e0-714a4b4934aa", name: "Ko Olina Golf Club", rank: null, stars: 3, lat: 21.338, lng: -158.118, fee: 275, est: true, guest: false },
    { id: "ddda8b2e-c022-4692-a32d-91a8dd7df7a7", name: "Kapolei Golf Course", rank: null, stars: 3, lat: 21.342, lng: -158.064, fee: 210, est: true, guest: false },
    { id: "w:ala-wai-golf-course", name: "Ala Wai Golf Course", rank: null, stars: 2, lat: 21.285, lng: -157.82, fee: 85, est: true, guest: false },
  ] },
  { slug: "coeur-dalene", name: "Coeur d'Alene", area: "Northern Idaho", state: "ID", lodging: 3, season: [5,9], stay: "Coeur d'Alene Resort or a lake rental", airport: "GEG", airportMin: 45, tags: ["lake","mountain","resort","casino"], courses: [
    { id: "68a539bf-ac71-4b9e-9548-baa7897aadd4", name: "The Coeur d'Alene Resort Golf Course", rank: null, stars: 5, lat: 47.666, lng: -116.757, fee: 225, est: true, guest: false },
    { id: "337b71f5-6954-4a4b-b243-c2d6bdc505b2", name: "Circling Raven Golf Club", rank: null, stars: 4, lat: 47.424, lng: -116.958, fee: 260, est: false, guest: false },
    { id: "e2d61859-c953-4598-a883-5c60b934bbd3", name: "Prairie Falls Golf Club", rank: null, stars: 2, lat: 47.738, lng: -116.943, fee: 55, est: false, guest: false },
  ] },
  { slug: "puget-sound", name: "Chambers Bay and Puget Sound", area: "Washington", state: "WA", lodging: 2, season: [6,9], stay: "Tacoma or Gig Harbor", airport: "SEA", airportMin: 45, tags: ["links","walking","city","breweries"], courses: [
    { id: "56fb44ef-db2f-424c-8f4c-06908a65edce", name: "Chambers Bay", rank: null, stars: 5, lat: 47.206, lng: -122.575, fee: 325, est: true, guest: false },
    { id: "w:the-home-course", name: "The Home Course", rank: null, stars: 3, lat: 47.12, lng: -122.64, fee: 70, est: true, guest: false },
    { id: "e9dc35b9-c8c9-41e4-95a1-1f2f7fbe96cb", name: "Salish Cliffs Golf Club", rank: null, stars: 3, lat: 47.12, lng: -123.109, fee: 110, est: true, guest: false },
    { id: "a3e5c70b-9661-4acb-8301-c7c9a34ba53d", name: "White Horse Golf Club", rank: null, stars: 3, lat: 47.765, lng: -122.532, fee: 90, est: false, guest: false },
  ] },
  { slug: "san-antonio", name: "San Antonio", area: "Texas Hill Country", state: "TX", lodging: 3, season: [3,5], stay: "River Walk hotels or the JW Marriott at TPC", airport: "SAT", airportMin: 20, tags: ["resort","food","nightlife","city"], courses: [
    { id: "6b4cce70-2087-4c7b-a16f-b901e53644bd", name: "TPC San Antonio, Oaks Course", rank: null, stars: 4, lat: 29.657, lng: -98.395, fee: 340, est: true, guest: true },
    { id: "e8fc8378-f9bb-452b-8941-2fbbc118e993", name: "TPC San Antonio, Canyons Course", rank: null, stars: 4, lat: 29.674, lng: -98.402, fee: 265, est: true, guest: true },
    { id: "w:tapatio-springs", name: "Tapatio Springs", rank: null, stars: 3, lat: 29.8, lng: -98.775, fee: 145, est: true, guest: false },
    { id: "053e3a9b-f182-4259-91c8-da915d9dd482", name: "The Quarry Golf Club", rank: null, stars: 3, lat: 29.499, lng: -98.476, fee: 80, est: true, guest: false },
  ] },
  { slug: "gamble-sands", name: "Gamble Sands", area: "Central Washington", state: "WA", lodging: 3, season: [5,9], stay: "The Inn at Gamble Sands", airport: "GEG", airportMin: 150, tags: ["links","walking","resort","remote"], courses: [
    { id: "42aba40d-e9b7-4f04-a6ab-6caf5ffca516", name: "Gamble Sands", rank: null, stars: 5, lat: 48.067, lng: -119.652, fee: 325, est: false, guest: false },
    { id: "w:scarecrow-at-gamble-sands", name: "Scarecrow at Gamble Sands", rank: null, stars: 4, lat: 48.09, lng: -119.72, fee: 325, est: false, guest: false },
    { id: "w:quicksands-at-gamble-sands", name: "QuickSands short course", rank: null, stars: 3, lat: 48.09, lng: -119.72, fee: 80, est: true, guest: false },
  ] },
  { slug: "atlantic-city", name: "Atlantic City", area: "Jersey Shore", state: "NJ", lodging: 2, season: [5,10], stay: "Boardwalk casino hotels", airport: "ACY", airportMin: 20, tags: ["casino","nightlife","beach","value"], courses: [
    { id: "e2c3bf39-78bd-4252-bedf-49d81aadb486", name: "Twisted Dune Golf Club", rank: null, stars: 4, lat: 39.377, lng: -74.634, fee: 100, est: true, guest: false },
    { id: "w:shore-gate", name: "Shore Gate Golf Club", rank: null, stars: 4, lat: 39.19, lng: -74.72, fee: 120, est: true, guest: false },
    { id: "27b7c5ac-63ee-4e27-885b-22148a52ed11", name: "Blue Heron Pines Golf Club", rank: null, stars: 3, lat: 39.483, lng: -74.6, fee: 110, est: true, guest: false },
    { id: "6c78220e-4d53-4f18-9148-7f8143810c10", name: "McCullough's Emerald Golf Links", rank: null, stars: 2, lat: 39.358, lng: -74.611, fee: 60, est: true, guest: false },
  ] },
  { slug: "lake-oconee", name: "Lake Oconee", area: "Georgia", state: "GA", lodging: 4, season: [3,11], stay: "The Ritz-Carlton or cottages at Reynolds, which you need to book to play", airport: "ATL", airportMin: 90, tags: ["lake","resort","parkland","family"], courses: [
    { id: "4d77455e-1d1f-4bbc-8ffd-63d96330051e", name: "Reynolds, Great Waters", rank: null, stars: 5, lat: 33.323, lng: -83.341, fee: 350, est: true, guest: true },
    { id: "w:reynolds-oconee", name: "Reynolds, The Oconee", rank: null, stars: 4, lat: 33.45, lng: -83.23, fee: 350, est: true, guest: true },
    { id: "w:reynolds-national", name: "Reynolds, The National", rank: null, stars: 4, lat: 33.47, lng: -83.24, fee: 300, est: true, guest: true },
    { id: "w:reynolds-landing", name: "Reynolds, The Landing", rank: null, stars: 3, lat: 33.49, lng: -83.22, fee: 300, est: true, guest: true },
    { id: "w:reynolds-preserve", name: "Reynolds, The Preserve", rank: null, stars: 3, lat: 33.46, lng: -83.2, fee: 300, est: true, guest: true },
  ] },
];
