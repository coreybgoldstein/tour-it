// Scores, bets and who owes who on a locked-in trip. No login: anyone on the
// trip can add to it, and everyone sees the same page. Pure math, so the page
// and the emails always agree.
import type { PlanView, TripCourse } from "./types";

export type Round = { key: string; name: string; day: string | null };
export type Score = { golferId: string; round: string; gross: number };
export const MONEY_KINDS = ["DUE", "SPENT", "GAME", "PAID"] as const;
/**
 * DUE   everyone in `from` owes `amount` to a company. `paid` is who has.
 * SPENT `to[0]` put down `amount` for everyone in `from`, split evenly.
 * GAME  everyone in `from` lost `amount` each, and `to` split the pot.
 * PAID  `from[0]` handed `amount` to `to[0]`.
 */
export type Money = { id: string; kind: (typeof MONEY_KINDS)[number]; title: string; amount: number; from: string[]; to: string[]; paid: string[]; due: string | null; /** Whoever is looking can take it off. */ mine: boolean };
export type PlayView = { rounds: Round[]; scores: Score[]; money: Money[]; /** The last day is behind them. */ over: boolean };
export type PlayOp =
  | { op: "score"; round: string; golferId: string; gross: number | null }
  | { op: "money"; kind: Money["kind"]; title: string; amount: number; from: string[]; to: string[]; due?: string | null }
  | { op: "paid"; id: string; golferId: string; paid: boolean } | { op: "remove"; id: string };

/** Every round on the day by day, in order. The same course twice counts as two rounds. */
export function roundsFrom(plan: PlanView | null, courses: Pick<TripCourse, "name">[]): Round[] {
  const golf = plan?.items.filter((x) => x.kind === "golf").map((x) => ({ name: x.title, day: x.day as string | null })) ?? [];
  const seen = new Map<string, number>();
  return (golf.length ? golf : courses.map((c) => ({ name: c.name, day: null }))).map((r) => {
    const n = (seen.get(r.name) ?? 0) + 1; seen.set(r.name, n);
    return { ...r, key: `${r.name.slice(0, 100)}#${n}` };
  });
}

/** What each golfer is up or down, in cents. Money owed to a company isn't in here. */
export function balances(money: Money[], ids: string[]) {
  const b = new Map(ids.map((id) => [id, 0]));
  const move = (from: string[], to: string[], cents: number[]) => {
    from.forEach((f, i) => b.set(f, (b.get(f) ?? 0) - cents[i]));
    const pot = cents.reduce((s, c) => s + c, 0);
    even(pot, to.length).forEach((c, i) => b.set(to[i], (b.get(to[i]) ?? 0) + c));
  };
  for (const m of money) {
    const from = m.from.filter((x) => b.has(x)), to = m.to.filter((x) => b.has(x)), cents = m.amount * 100;
    if (m.kind === "DUE" || !from.length || !to.length) continue;
    move(from, to, m.kind === "SPENT" ? even(cents, from.length) : from.map(() => cents));
  }
  return b;
}
/** Splits cents so they always add back up. */
const even = (cents: number, n: number) => Array.from({ length: n }, (_, i) => Math.floor(cents / n) + (i < cents % n ? 1 : 0));

/** The fewest payments that square everyone up. */
export function settle(b: Map<string, number>) {
  const up = [...b].filter(([, c]) => c > 0).sort((x, y) => y[1] - x[1]).map((x) => [...x] as [string, number]);
  const down = [...b].filter(([, c]) => c < 0).sort((x, y) => x[1] - y[1]).map(([id, c]) => [id, -c] as [string, number]);
  const out: { from: string; to: string; cents: number }[] = [];
  for (let i = 0, j = 0; i < down.length && j < up.length;) {
    const c = Math.min(down[i][1], up[j][1]);
    out.push({ from: down[i][0], to: up[j][0], cents: c });
    down[i][1] -= c; up[j][1] -= c;
    if (!down[i][1]) i++;
    if (!up[j][1]) j++;
  }
  return out.filter((x) => x.cents >= 50); // nobody is chasing anyone for 30 cents
}

/** Best net total first. Anyone missing a round sits below those who played them all. */
export function standings(rounds: Round[], scores: Score[], golfers: { id: string; name: string; handicap: number | null }[]) {
  return golfers.map((g) => {
    const mine = rounds.map((r) => scores.find((s) => s.golferId === g.id && s.round === r.key)?.gross ?? null), got = mine.filter((x): x is number => x != null);
    const gross = got.reduce((s, x) => s + x, 0);
    return { ...g, rounds: mine, played: got.length, gross, net: gross - got.length * Math.round(g.handicap ?? 0) };
  }).sort((a, b) => b.played - a.played || a.net - b.net || a.gross - b.gross);
}
export const dollars = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
