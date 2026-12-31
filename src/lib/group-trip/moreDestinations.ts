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
];
