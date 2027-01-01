import {
  Backpack, BadgeDollarSign, Ban, Baseball, Basketball, Bed, BedSingle, Beef, Beer, Binoculars, BoxingGlove, Bus, Cake, Landmark, Globe, Briefcase, Building2, CalendarClock, CalendarDays, Car, CarFront, ChefHat,
  Dices, Drama, Fish, Flag, Flame, Flower2, FootballHelmet, Footprints, Gem, GolfBall, Guitar, Heart, Hotel, House, IceHockey,
  LandPlot, Leaf, Luggage, Martini, Moon, Mountain, PartyPopper, Plane, PlaneLanding, Repeat2, Route, Sailboat, Shuffle, Smartphone,   Sprout, Sun, Sunrise, Sunset, Target, Tent, ThumbsDown, ThumbsUp, Ticket, TreePalm, Trees, TrendingUp, Trophy, User, Users, UtensilsCrossed, Van, Waves, Wheat,
  createLucideIcon, type LucideIcon,
} from "lucide-react";
import { DESTINATIONS } from "@/lib/group-trip/destinationTags";
import { WORLD_TAGS } from "@/lib/group-trip/worldTags";
import css from "./groupTrip.module.css";

// The ones Lucide doesn't have, drawn on the same grid.
const FootballBall = createLucideIcon("gt-football", [
  ["path", { d: "M3.2 20.8C1.4 14 3 8.2 6.6 5.2 9.8 2.6 15 1.6 20.8 3.2 22.4 9 21.4 14.2 18.8 17.4 15.8 21 10 22.6 3.2 20.8Z", key: "a" }],
  ["path", { d: "m8.5 15.5 7-7", key: "b" }], ["path", { d: "m9.7 11.7 2.6 2.6", key: "c" }], ["path", { d: "m11.7 9.7 2.6 2.6", key: "d" }],
]);
const Hoop = createLucideIcon("gt-hoop", [
  ["path", { d: "M6 13H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-2", key: "a" }],
  ["path", { d: "M6 12h12", key: "b" }], ["path", { d: "m7.5 12 1.5 9h6l1.5-9", key: "c" }], ["path", { d: "m8.2 16.5 7.6 0", key: "d" }], ["path", { d: "M9.5 8V6.5h5V8", key: "e" }],
]);
const HorseHead = createLucideIcon("gt-horse", [
  ["path", { d: "M11.5 12H11", key: "a" }], ["path", { d: "M5 15a4 4 0 0 0 4 4h7.8l.3.3a3 3 0 0 0 4-4.46L12 7c0-3-1-5-1-5S8 3 8 7c-4 1-6 3-6 3", key: "b" }], ["path", { d: "M6.14 17.8S4 19 2 22", key: "c" }],
]);
const CheckeredFlag = createLucideIcon("gt-checkered", [
  ["path", { d: "M4 22V3", key: "a" }], ["path", { d: "M4 3h17v12H4", key: "b" }],
  ["path", { d: "M4 3h5.7v4H4zM15.3 3H21v4h-5.7zM9.7 7h5.6v4H9.7zM4 11h5.7v4H4zM15.3 11H21v4h-5.7z", fill: "currentColor", stroke: "none", key: "c" }],
]);

const TexasStar = createLucideIcon("gt-texas", [
  ["path", { d: "M12.00 2.00L14.67 9.22L22.37 9.53L16.33 14.31L18.41 21.72L12.00 17.45L5.59 21.72L7.67 14.31L1.63 9.53L9.33 9.22Z", strokeWidth: 1.5, key: "a" }],
  ["path", { d: "M12 12.9L12.00 2.00L9.33 9.22ZM12 12.9L22.37 9.53L14.67 9.22ZM12 12.9L18.41 21.72L16.33 14.31ZM12 12.9L5.59 21.72L12.00 17.45ZM12 12.9L1.63 9.53L7.67 14.31Z", fill: "currentColor", strokeWidth: 0.4, key: "b" }],
]);

/** What kind of trip it is, at a glance. */
const TAG: Record<string, [LucideIcon, string]> = {
  links: [Flag, "Links"], ocean: [Waves, "Ocean"], desert: [Sun, "Desert"], mountain: [Mountain, "Mountain"], parkland: [Trees, "Parkland"], lake: [Sailboat, "Lake"],
  walking: [Footprints, "Walking"], beach: [TreePalm, "Beach"], casino: [Dices, "Casino"], nightlife: [Martini, "Nightlife"], food: [UtensilsCrossed, "Food"], breweries: [Beer, "Breweries"],
  value: [BadgeDollarSign, "Good value"], resort: [Hotel, "Resort"], city: [Building2, "City"], fishing: [Fish, "Fishing"], outdoors: [Tent, "Outdoors"], family: [Users, "Family"], remote: [Moon, "Off the grid"],
};
export const tagsOf = (slug: string) => DESTINATIONS[slug] ?? WORLD_TAGS[slug] ?? [];
export function TripTags({ slug, max = 4 }: { slug: string; max?: number }) {
  const tags = tagsOf(slug).slice(0, max);
  return (
    <ul className={css.tags}>
      {tags.map((t) => { const x = TAG[t]; if (!x) return null; const [I, name] = x; return <li key={t}><I size={17} strokeWidth={2.2} aria-hidden="true" />{name}</li>; })}
    </ul>
  );
}

const FUN: Record<string, LucideIcon> = {
  nfl: FootballBall, cfb: FootballHelmet, nba: Basketball, hoops: Hoop, mlb: Baseball, nhl: IceHockey, concert: Guitar, show: Drama, pga: Trophy, horses: HorseHead, ufc: BoxingGlove, racing: CheckeredFlag,
  shortcourse: LandPlot, drinks: Beer, boat: Sailboat, fish: Fish, casino: Dices, food: UtensilsCrossed, outdoors: Tent, nightlife: Martini, sight: Binoculars,
};
export const FunIcon = ({ kind }: { kind: string }) => { const I = FUN[kind] ?? Ticket; return <I size={21} strokeWidth={2} aria-hidden="true" />; };

/** Every answer button gets one, so a row never looks half finished. */
const ANSWER: Record<string, LucideIcon> = {
  "Buddies trip": Users, "Annual trip": CalendarDays, "Bachelor party": PartyPopper, "Bachelorette party": Martini, Birthday: Cake, Couples: Heart, Family: House, "Work group": Briefcase,
  "Play the day we land": PlaneLanding, "Land and settle in": Luggage, "People arrive on different days": CalendarClock, Flexible: Shuffle,
  "Hard ceiling": Ban, "Stretch for something special": TrendingUp, "Money is not the issue": Gem,
  "Bucket list courses": Trophy, "Hidden gems": Gem, "Big views": Binoculars, "Best value": BadgeDollarSign, "Short drives": Route, "Fun off the course": Martini,
  "Bring it on": Flame, "If it helps": Repeat2, "No thanks": Ban,
  Links: Flag, Ocean: Waves, Desert: Sun, Mountain, Parkland: Trees, "Open to anything": Shuffle,
  "Single digits": Target, "Mid handicaps": GolfBall, "High handicaps": Shuffle, "New to golf": Sprout,
  "Fine if it's worth it": ThumbsUp, "Skip them": ThumbsDown,
  Walk: Footprints, Ride: CarFront, Mix: Shuffle, "Caddies please": Backpack,
  "First off": Sunrise, "Mid morning": Sun, Afternoon: Sunset,
  California: Waves, Arizona: Sun, Texas: TexasStar, Florida: TreePalm, Hawaii: Flower2, Northwest: Trees, "Mountain West": Mountain, Southwest: Sunset, Midwest: Wheat, Southeast: Flag, Northeast: Leaf, Caribbean: Sailboat, "Italy, Greece and Turkey": Landmark, "Northern Europe": Building2,
  "Split a house": House, Hotel, "Resort on the course": Flag, "Cheapest that works": BadgeDollarSign,
  "Own room": BedSingle, "Two to a room": Bed, Whatever: Shuffle,
  "Resort shuttles": Bus, "Rental cars": Car, "One big van": Van, Rideshare: Smartphone,
  NFL: FootballBall, "College football": FootballHelmet, NBA: Basketball, "College hoops": Hoop, MLB: Baseball, NHL: IceHockey, Concert: Guitar, "Comedy or a show": Drama, "PGA Tour event": Trophy, "Horse racing": HorseHead, "UFC or boxing": BoxingGlove, Racing: CheckeredFlag,
  "Great restaurants": UtensilsCrossed, "Group dinner": Beef, "Nights out": Martini, "Breweries and distilleries": Beer, Casino: Dices, Beach: TreePalm, Spa: Flower2, "Boat day": Sailboat, "Fishing charter": Fish, "Short course": LandPlot, "Hikes and outdoors": Tent, "Quiet nights": Moon, "Private chef": ChefHat,
  "One or two": User, "Half the group": Users,
  "No red-eyes": Moon, "No connecting flights": Plane, "No sharing beds": BedSingle, "No walking-only courses": Footprints, "No splitting the group": Users,
};
export const AnswerIcon = ({ name }: { name: string }) => { const I = ANSWER[name]; return I ? <I size={20} strokeWidth={2} aria-hidden="true" /> : null; };

const COST: Record<string, LucideIcon> = { golf: Flag, stay: Bed, food: UtensilsCrossed, around: Car, there: Plane };
export const CostIcon = ({ kind }: { kind: string }) => { const I = COST[kind] ?? Flag; return <I size={21} strokeWidth={2} aria-hidden="true" />; };

export const STEP_ICON: Record<string, LucideIcon> = { Where: Globe, Crew: Users, Dates: CalendarDays, Golf: Flag, Extras: PartyPopper };
