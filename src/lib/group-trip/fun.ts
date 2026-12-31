// What to do off the course, by destination. `months` is [first, last] and can
// wrap past December. These are the usual seasons, not a schedule, so the UI
// always says to check dates. Teams get the odds of a home game instead. Swap
// in a live events feed when we have one.
import { MLB_LOCKOUT_YEAR, homeGameOdds, type League } from "./odds";
import type { Answers } from "./types";

export type FunKind =
  | "nfl" | "cfb" | "nba" | "hoops" | "mlb" | "nhl" | "concert" | "show" | "pga" | "horses" | "ufc" | "racing"
  | "shortcourse" | "drinks" | "boat" | "fish" | "casino" | "food" | "outdoors" | "nightlife" | "sight";
export type Fun = {
  kind: FunKind; text: string; months?: [number, number];
  /** Exact dates. Only shows when the trip overlaps. */
  on?: [string, string];
  /** Home teams nearby. We show the odds one of them is home during the trip. */
  teams?: number;
};

const SUMMER: [number, number] = [6, 9];
const team = (kind: League, text: string, teams = 1): Fun => ({ kind, text, teams });
// 2027 PGA Tour dates checked against pgatour.com, NBC Sports and Golf Digest, Dec 2026.
const pga = (text: string, from: string, to: string): Fun => ({ kind: "pga", text, on: [from, to] });
const f = (kind: FunKind, text: string, months?: [number, number]): Fun => ({ kind, text, months });

/** Abroad, plus the newer areas at home. Long-standing places only, nothing that needs a schedule. */
const ABROAD: Record<string, Fun[]> = {
  "punta-cana": [f("boat", "Catamaran day to Saona Island"), f("casino", "Resort casinos in Bavaro"), f("nightlife", "Late nights in Bavaro")],
  "casa-de-campo": [f("boat", "Boat to Catalina Island"), f("sight", "Altos de Chavón, the stone village on the property")],
  "montego-bay": [f("outdoors", "Dunn's River Falls, a morning trip"), f("boat", "Snorkel boats off Doctor's Cave")],
  barbados: [f("drinks", "Rum tour at Mount Gay"), f("food", "Friday fish fry at Oistins"), f("boat", "Catamaran and turtle swim")],
  "puerto-rico-northeast": [f("sight", "Old San Juan"), f("outdoors", "El Yunque rainforest"), f("casino", "Casinos in San Juan")],
  bermuda: [f("boat", "Boat day over the reefs"), f("drinks", "Swizzles at the Swizzle Inn")],
  "los-cabos": [f("fish", "Marlin charters out of Cabo San Lucas"), f("boat", "Boat out to the Arch"), f("nightlife", "Cabo San Lucas after dark")],
  "puerto-vallarta-nayarit": [f("boat", "Boat day on Banderas Bay"), f("nightlife", "The Malecón at night"), f("fish", "Fishing charters")],
  "riviera-maya": [f("sight", "Tulum ruins"), f("outdoors", "Swim in a cenote"), f("nightlife", "Fifth Avenue in Playa del Carmen")],
  cancun: [f("nightlife", "The Hotel Zone after dark"), f("boat", "Ferry or boat to Isla Mujeres")],
  guanacaste: [f("fish", "Offshore fishing charters"), f("outdoors", "Ziplines and volcano hikes")],
  "st-andrews": [f("shortcourse", "The Himalayas, the putting course beside the Old Course"), f("drinks", "Whisky tour at Kingsbarns Distillery"), f("sight", "Walk the Old Course on a Sunday")],
  "east-lothian": [f("sight", "Edinburgh for a night, under an hour away"), f("drinks", "Glenkinchie whisky distillery")],
  ayrshire: [f("sight", "Robert Burns country"), f("nightlife", "Glasgow for a night out")],
  "inverness-nairn": [f("sight", "Loch Ness"), f("drinks", "Speyside whisky distilleries")],
  dornoch: [f("drinks", "Glenmorangie whisky distillery"), f("sight", "Dunrobin Castle")],
  aberdeen: [f("sight", "Dunnottar Castle"), f("nightlife", "Aberdeen pubs")],
  perthshire: [f("outdoors", "Clay shooting and falconry at Gleneagles"), f("drinks", "Highland whisky distilleries")],
  kerry: [f("nightlife", "Live music in the Killarney pubs"), f("sight", "Ring of Kerry drive")],
  clare: [f("sight", "Cliffs of Moher"), f("nightlife", "Trad music in Doolin and Lahinch")],
  "north-dublin-links": [f("drinks", "Guinness Storehouse"), f("nightlife", "Dublin pubs"), f("food", "Seafood on the pier in Howth")],
  "causeway-coast": [f("sight", "Giant's Causeway"), f("drinks", "Bushmills whiskey distillery")],
  "county-down": [f("sight", "Titanic Belfast"), f("outdoors", "Hike in the Mournes")],
  donegal: [f("sight", "Slieve League cliffs"), f("nightlife", "Pub music in Donegal")],
  "southport-and-liverpool-links": [f("sight", "Beatles sights in Liverpool"), f("nightlife", "Liverpool after dark")],
  "surrey-and-berkshire-heathland": [f("show", "London shows, about an hour away"), f("sight", "Windsor Castle")],
  "vilamoura-quinta-do-lago": [f("nightlife", "Vilamoura marina bars"), f("boat", "Boat to the Benagil sea caves")],
  "lagos-portimao": [f("boat", "Boat to the Benagil sea caves"), f("nightlife", "Lagos old town")],
  "lisbon-cascais-sintra": [f("sight", "The palaces at Sintra"), f("food", "Seafood in Cascais"), f("nightlife", "Lisbon after dark")],
  marbella: [f("nightlife", "Puerto Banús"), f("food", "Tapas in the old town")],
  mallorca: [f("boat", "Boat day along the coast"), f("food", "Tapas in Palma")],
  "girona-costa-brava": [f("food", "Girona's old town restaurants"), f("sight", "Dalí museum in Figueres")],
  iceland: [f("sight", "The Blue Lagoon"), f("outdoors", "Golden Circle geysers and waterfalls")],
  belek: [f("sight", "Roman theater at Aspendos")],
  "banff-canmore": [f("outdoors", "Lake Louise and Moraine Lake"), f("outdoors", "Banff hot springs")],
  "cabot-cape-breton": [f("sight", "The Cabot Trail drive"), f("shortcourse", "The Nest, a short course at Cabot")],
  "kelowna-okanagan": [f("drinks", "Okanagan wineries"), f("boat", "Boat day on Okanagan Lake")],
  "kohler-erin-hills": [f("boat", "Lake Michigan charters", [5, 9]), f("drinks", "Milwaukee breweries")],
  "rtj-trail-birmingham": [f("food", "Birmingham barbecue"), f("racing", "Barber Motorsports Museum")],
  "french-lick": [f("casino", "French Lick casino on property"), f("sight", "The dome at West Baden Springs")],
  "brainerd-lakes": [f("boat", "Pontoon day on Gull Lake", [5, 9]), f("fish", "Walleye guides", [5, 10])],
  "jekyll-island": [f("fish", "Inshore fishing charters"), f("sight", "Driftwood Beach")],
  "ocean-city-md": [f("nightlife", "The boardwalk and Seacrets", [5, 9]), f("fish", "White marlin charters", [6, 9])],
  albuquerque: [f("casino", "Sandia and Santa Ana casinos"), f("sight", "Sandia Peak Tramway")],
  pei: [f("food", "Lobster suppers"), f("sight", "Red sand beaches at Cavendish")],
};

export const FUN: Record<string, Fun[]> = {
  ...ABROAD,
  "bandon-dunes-marathon": [f("shortcourse", "The Preserve, a 13-hole par 3 course above the ocean"), f("shortcourse", "The Punchbowl, a giant putting course made for drinks and bets")],
  "big-cedar-ozarks": [f("fish", "Bass fishing on Table Rock Lake"), f("show", "Live shows in Branson"), f("boat", "A boat day on Table Rock Lake", [5, 9])],
  "big-island-golf": [f("sight", "Night snorkel with manta rays off Kona"), f("outdoors", "Hawaii Volcanoes National Park"), f("fish", "Deep sea fishing out of Kona")],
  "biloxi-gulf-coast-casino": [f("casino", "Beachfront casinos right where you sleep"), f("fish", "Gulf fishing charters"), team("nfl", "Saints games in New Orleans, about 90 minutes away"), team("nba", "Pelicans games in New Orleans, about 90 minutes away")],
  "cape-cod-loop": [team("mlb", "Red Sox at Fenway on the way in or out"), f("sight", "Cape Cod League baseball, future big leaguers for free", [6, 8]), f("boat", "Whale watching", [4, 10])],
  "central-oregon-bend": [f("drinks", "The Bend Ale Trail, one of the best beer towns in the country"), f("concert", "Outdoor concerts at Hayden Homes Amphitheater", SUMMER), f("outdoors", "Smith Rock hikes")],
  "chicago-publics": [team("mlb", "Cubs at Wrigley or the White Sox", 2), team("nfl", "Bears games"), team("nba", "Bulls games"), team("nhl", "Blackhawks games"), f("show", "Second City and the comedy clubs"), f("food", "Steakhouses and deep dish")],
  "coastal-carolina-public": [f("food", "Charleston, one of the best food cities in the South"), f("boat", "Charleston Harbor by boat"), f("fish", "Inshore fishing charters"), f("sight", "RiverDogs minor league baseball", [4, 9])],
  "coeur-dalene-lakes": [f("boat", "A boat day on Lake Coeur d'Alene", [5, 9]), team("hoops", "Gonzaga basketball in Spokane"), f("outdoors", "Lake trails and ziplines")],
  "colorado-rockies-loop": [f("outdoors", "Whitewater rafting", [5, 8]), f("concert", "Red Rocks, on the way back to Denver", [4, 10]), team("mlb", "Rockies games in Denver"), f("concert", "Outdoor concerts in Vail", SUMMER)],
  "greenbrier-stretch": [f("casino", "The casino under the hotel"), f("sight", "The Cold War bunker tour"), f("outdoors", "Falconry, fly fishing and off-road driving")],
  "hilton-head-lowcountry": [pga("The RBC Heritage at Harbour Town, April 15 to 18", "2027-04-15", "2027-04-18"), f("fish", "Fishing charters"), f("nightlife", "A night out in Savannah"), f("boat", "Dolphin and sunset cruises")],
  "kentucky-bourbon-trail": [f("drinks", "Distillery tours on the Bourbon Trail"), f("horses", "Horse racing at Keeneland", [4, 4]), f("horses", "Horse racing at Keeneland", [10, 10]), f("horses", "Churchill Downs in the spring meet", [5, 6]), team("hoops", "Kentucky or Louisville basketball", 2)],
  "lake-of-the-ozarks": [f("boat", "Rent a boat and bar hop by water", [5, 9]), f("fish", "Lake fishing"), f("food", "Lakefront barbecue")],
  "long-island-loop": [team("mlb", "Yankees or Mets", 2), team("nhl", "Islanders at UBS Arena"), team("nba", "Knicks or Nets", 2), f("concert", "Summer concerts at Jones Beach", SUMMER), f("show", "Broadway or a comedy club in the city")],
  "maui-trade-winds": [f("sight", "Sunrise at the top of Haleakala"), f("boat", "Whale watching", [12, 4]), f("boat", "Snorkel trip to Molokini")],
  "mesquite-wolf-creek": [f("casino", "Cheap tables in Mesquite"), f("outdoors", "Zion National Park for a day"), f("nightlife", "Las Vegas, a little over an hour away")],
  "monterey-coast": [pga("The AT&T Pebble Beach Pro-Am, February 4 to 7", "2027-02-04", "2027-02-07"), pga("The U.S. Open at Pebble Beach, June 17 to 20. Check when Pebble is closed to the public", "2027-06-07", "2027-06-21"), f("shortcourse", "The Hay, the short course at Pebble"), f("sight", "17-Mile Drive at sunset"), f("racing", "Racing at Laguna Seca", [4, 10])],
  "myrtle-beach-classic": [f("nightlife", "Broadway at the Beach"), f("fish", "Fishing charters"), f("sight", "Pelicans minor league baseball", [4, 9]), f("show", "Live music and variety shows")],
  "napa-sonoma-wine": [f("drinks", "Winery tastings between rounds"), team("mlb", "Giants games in San Francisco"), team("nba", "Warriors games in San Francisco"), f("racing", "Racing at Sonoma Raceway", [3, 10])],
  "nc-sandhills-architecture": [f("shortcourse", "The Cradle, Pinehurst's 9-hole par 3 with music and drinks"), f("drinks", "Pinehurst Brewing Company"), team("nhl", "Hurricanes games in Raleigh"), team("hoops", "Duke, Carolina or NC State basketball", 3)],
  "pinehurst-pilgrimage": [f("shortcourse", "The Cradle, Pinehurst's 9-hole par 3 with music and drinks"), f("shortcourse", "Thistle Dhu, the big putting course by the clubhouse"), f("drinks", "Pinehurst Brewing Company"), team("nhl", "Hurricanes games in Raleigh"), team("hoops", "Duke, Carolina or NC State basketball", 3)],
  "nebraska-sandhills": [f("shortcourse", "The Horse Course at The Prairie Club, 10 short holes and no set tees"), f("outdoors", "Floating the river near Valentine", [5, 9]), f("sight", "Some of the darkest skies in the country")],
  "northern-michigan-loop": [f("drinks", "Traverse City breweries and wineries"), f("fish", "Charter fishing on Lake Michigan", [5, 9]), f("concert", "Summer concerts at Interlochen", [6, 8]), f("shortcourse", "The Bootlegger, the short course at Forest Dunes")],
  "orlando-family-sampler": [team("nba", "Magic games"), pga("The Arnold Palmer Invitational at Bay Hill, March 18 to 21", "2027-03-18", "2027-03-21"), f("sight", "The theme parks"), f("fish", "Bass fishing on the Butler Chain")],
  "palm-springs-warmup": [f("concert", "Coachella and Stagecoach season", [4, 4]), f("concert", "Concerts at Acrisure Arena"), pga("The American Express at PGA West, January 21 to 24", "2027-01-21", "2027-01-24"), f("casino", "Desert casinos"), f("sight", "Pro tennis at Indian Wells", [3, 3])],
  "park-city-altitude": [f("drinks", "High West Distillery in Park City"), team("nba", "Jazz games in Salt Lake City"), team("nhl", "Mammoth games in Salt Lake City"), f("concert", "Outdoor concerts at Deer Valley", SUMMER)],
  "san-diego-coastal": [team("mlb", "Padres at Petco Park"), pga("The Sentry at Torrey Pines, January 27 to 30", "2027-01-27", "2027-01-30"), f("horses", "Racing at Del Mar, right by the ocean", [7, 9]), f("drinks", "San Diego breweries"), f("fish", "Deep sea fishing charters")],
  "scottsdale-desert-run": [f("mlb", "Spring training, 15 teams in one valley", [3, 3]), pga("The WM Phoenix Open, February 11 to 14", "2027-02-11", "2027-02-14"), team("nba", "Suns games"), team("mlb", "Diamondbacks games"), team("nfl", "Cardinals games"), f("nightlife", "Old Town Scottsdale")],
  "streamsong-experience": [f("shortcourse", "The Chain, Streamsong's short course"), f("fish", "Bass fishing on the property"), f("outdoors", "Sporting clays")],
  "sun-valley-mountain": [f("fish", "Fly fishing at Silver Creek", [5, 10]), f("concert", "Summer concerts at the Sun Valley Pavilion", SUMMER), f("outdoors", "Hikes and gondola rides")],
  "tahoe-summer": [f("concert", "Summer concerts at the outdoor arena in Stateline", SUMMER), f("casino", "Stateline casinos"), f("boat", "A boat day on Lake Tahoe", [6, 9]), f("sight", "The celebrity golf championship at Edgewood", [7, 7])],
  "tampa-bay-sampler": [team("nhl", "Lightning games"), team("nfl", "Buccaneers games"), team("mlb", "Rays games"), f("mlb", "Yankees spring training", [3, 3]), pga("The Valspar Championship at Innisbrook, May 6 to 9", "2027-05-06", "2027-05-09"), f("fish", "Gulf fishing charters")],
  "tucson-desert": [team("hoops", "Arizona basketball"), team("cfb", "Arizona football"), f("outdoors", "Mount Lemmon or Saguaro National Park"), f("food", "Some of the best Mexican food in the country")],
  "vegas-strip-stretch": [team("nhl", "Golden Knights games"), team("nfl", "Raiders games"), f("concert", "The Sphere and the big residencies"), f("ufc", "UFC and boxing cards"), f("show", "Comedy and shows every night"), f("casino", "The Strip"), f("racing", "Formula 1 on the Strip", [11, 11])],
  "vermont-fall-foliage": [f("sight", "Peak fall color", [9, 10]), f("drinks", "Burlington breweries"), f("boat", "Lake Champlain by boat", [5, 10])],
  "williamsburg-historic": [f("drinks", "Colonial taverns and local breweries"), f("sight", "Busch Gardens", [4, 10]), f("sight", "Colonial Williamsburg and Yorktown")],
  "wisconsin-sand": [f("shortcourse", "The Sandbox, a 17-hole par 3 course at Sand Valley"), team("nfl", "Packers at Lambeau Field"), team("cfb", "Wisconsin football in Madison"), team("mlb", "Brewers games in Milwaukee")],
};

const WANT: Record<string, FunKind[]> = {
  NFL: ["nfl"], "College football": ["cfb"], NBA: ["nba"], "College hoops": ["hoops"], MLB: ["mlb"], NHL: ["nhl"], Concert: ["concert"], "Comedy or a show": ["show"],
  "PGA Tour event": ["pga"], "Horse racing": ["horses"], "UFC or boxing": ["ufc"], Racing: ["racing"],
  "Distillery or brewery tour": ["drinks"], "Boat day": ["boat"], "Fishing charter": ["fish"], "Short course at sunset": ["shortcourse"], "Hike or outdoors": ["outdoors"], "Big steak dinner": ["food"],
  Breweries: ["drinks"], Casino: ["casino"], Nightlife: ["nightlife"], "Dine out": ["food"],
};
const TIMED: FunKind[] = ["nfl", "cfb", "nba", "hoops", "mlb", "nhl", "concert", "show", "pga", "horses", "ufc", "racing"];

export const wantedFun = (a: Answers): FunKind[] =>
  [...new Set(["event", "extras", "off"].flatMap((k) => (Array.isArray(a[k]) ? (a[k] as string[]) : [])).flatMap((x) => WANT[x] ?? []))];

const inMonths = (x: Fun, start: string) => {
  if (!x.months) return true;
  if (!start) return false; // no dates yet, so don't promise something seasonal
  const m = +start.slice(5, 7), [a, b] = x.months;
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
};

export type FunItem = {
  kind: FunKind; text: string; wanted: boolean;
  /** Has a schedule we haven't checked. */
  checkDates: boolean;
  /** Percent chance of a home game while they're there. */
  odds: number | null;
  /** The season itself is in doubt. */
  shaky: boolean;
};

/** What's on around those dates, things they asked for first. */
export function funFor(slug: string, start: string, end: string, wanted: FunKind[] = []): FunItem[] {
  return (FUN[slug] ?? []).flatMap((x): FunItem[] => {
    const odds = x.teams ? homeGameOdds(x.kind as League, start, end, x.teams) : null;
    if (x.teams ? !odds : x.on ? !(start && start <= x.on[1] && (end || start) >= x.on[0]) : !inMonths(x, start)) return [];
    return [{ kind: x.kind, text: x.text, wanted: wanted.includes(x.kind), odds, checkDates: !x.teams && !x.on && TIMED.includes(x.kind), shaky: x.kind === "mlb" && !!x.teams && start.startsWith(MLB_LOCKOUT_YEAR) }];
  }).sort((a, b) => +b.wanted - +a.wanted);
}
/** "95%+" is as sure as we get without the real schedule. */
export const sayOdds = (n: number) => (n >= 95 ? "95%+" : `${n}%`);
