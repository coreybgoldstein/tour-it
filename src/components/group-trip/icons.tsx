import {
  BadgeDollarSign, Beef, Beer, Building2, CalendarDays, Car, CircleDot, Dices, Dumbbell, Fish, Flag, Flower2, Footprints, Heart, Hotel, House,
  Martini, Medal, Moon, Mountain, Music, PartyPopper, Plane, Sailboat, Shirt, Spade, Sparkles, Star, Sun, Swords, Target, Tent, Ticket, TreePalm, Trees, Trophy,
  Users, UtensilsCrossed, Wallet, Waves, ChefHat, Briefcase, Bed, Mic, Binoculars, Flame, Volleyball, Snowflake, type LucideIcon,
} from "lucide-react";
import { DESTINATIONS } from "@/lib/group-trip/destinationTags";
import css from "./groupTrip.module.css";

/** What kind of trip it is, at a glance. */
const TAG: Record<string, [LucideIcon, string]> = {
  links: [Flag, "Links"], ocean: [Waves, "Ocean"], desert: [Sun, "Desert"], mountain: [Mountain, "Mountain"], parkland: [Trees, "Parkland"], lake: [Sailboat, "Lake"],
  walking: [Footprints, "Walking"], beach: [TreePalm, "Beach"], casino: [Dices, "Casino"], nightlife: [Martini, "Nightlife"], food: [UtensilsCrossed, "Food"], breweries: [Beer, "Breweries"],
  value: [BadgeDollarSign, "Good value"], resort: [Hotel, "Resort"], city: [Building2, "City"], fishing: [Fish, "Fishing"], outdoors: [Tent, "Outdoors"], family: [Users, "Family"], remote: [Moon, "Off the grid"],
};
export function TripTags({ slug, max = 4 }: { slug: string; max?: number }) {
  const tags = (DESTINATIONS[slug] ?? []).slice(0, max);
  return (
    <ul className={css.tags}>
      {tags.map((t) => { const x = TAG[t]; if (!x) return null; const [I, name] = x; return <li key={t}><I size={17} strokeWidth={2.2} aria-hidden="true" />{name}</li>; })}
    </ul>
  );
}

const FUN: Record<string, LucideIcon> = {
  nfl: Trophy, cfb: Trophy, nba: Volleyball, hoops: Volleyball, mlb: CircleDot, nhl: Snowflake, concert: Music, show: Mic, pga: Medal, horses: Star, ufc: Dumbbell, racing: Flag,
  shortcourse: Target, drinks: Beer, boat: Sailboat, fish: Fish, casino: Dices, food: UtensilsCrossed, outdoors: Tent, nightlife: Martini, sight: Binoculars,
};
export const FunIcon = ({ kind }: { kind: string }) => { const I = FUN[kind] ?? Ticket; return <I size={19} strokeWidth={2.2} aria-hidden="true" />; };

/** Small icons on the answer buttons, only where they help you scan. */
const ANSWER: Record<string, LucideIcon> = {
  Links: Flag, Ocean: Waves, Desert: Sun, Mountain, Parkland: Trees, Walking: Footprints, Walk: Footprints, Ride: Car, "Caddies please": Users,
  "Great courses": Trophy, "Best value": BadgeDollarSign, "Easy logistics": Plane,
  "Split a house": House, Hotel, "Resort on the course": Flag, "Cheapest that works": BadgeDollarSign, "Own room": Bed, "Two to a room": Users,
  NFL: Trophy, "College football": Trophy, NBA: Volleyball, "College hoops": Volleyball, MLB: CircleDot, NHL: Snowflake, Concert: Music, "Comedy or a show": Mic, "PGA Tour event": Medal, "Horse racing": Star, "UFC or boxing": Dumbbell, Racing: Flag,
  Food: UtensilsCrossed, Nightlife: Martini, Casino: Dices, Beach: TreePalm, Breweries: Beer, Spa: Flower2, "Early nights": Moon,
  "Big steak dinner": Beef, "Distillery or brewery tour": Beer, "Boat day": Sailboat, "Fishing charter": Fish, "Short course at sunset": Target, "Poker night": Spade, "Private chef": ChefHat, "Custom hats or polos": Shirt, "Hike or outdoors": Tent, Cigars: Flame,
  "Buddies trip": Users, "Annual trip": CalendarDays, "Bachelor party": PartyPopper, Couples: Heart, Family: Users, "Work group": Briefcase, "Father and son": Star, "Ryder Cup teams": Swords, Skins: BadgeDollarSign,
};
export const AnswerIcon = ({ name }: { name: string }) => { const I = ANSWER[name]; return I ? <I size={18} strokeWidth={2.2} aria-hidden="true" /> : null; };

export const STEP_ICON: Record<string, LucideIcon> = { Crew: Users, Dates: CalendarDays, Money: Wallet, Golf: Flag, Travel: Plane, Fun: PartyPopper, "Seal it": Sparkles };
