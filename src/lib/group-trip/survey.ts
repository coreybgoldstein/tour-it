import { ANYWHERE, cleanAnswers } from "./questions";
import type { Answers, Survey, SurveyTotals } from "./types";

// The group answers first, then we pick trips. This turns everyone's surveys
// into one set of answers. Nothing is averaged: places and priorities count
// like votes, the budget is one most people can meet, and every allergy stays.

type Who = { survey: Survey | null; maxBudget: number | null; answeredAt: string | null };
const MAX_PLACES = 4, MAX_PRIO = 3;
/** Fewer budgets than this and a group number could give someone away. */
const MIN_BUDGETS = 3;

export function cleanSurvey(raw: unknown): Survey {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const a = cleanAnswers({ where: r.where, prio: r.prio, level: Array.isArray(r.level) ? r.level.slice(0, 1) : [], food: typeof r.food === "string" ? r.food.replace(/\s+/g, " ").slice(0, 160) : "" });
  const list = (k: string) => (Array.isArray(a[k]) ? (a[k] as string[]) : []);
  return { where: list("where"), prio: list("prio").slice(0, MAX_PRIO), level: list("level"), food: typeof a.food === "string" ? a.food : "" };
}

const count = (lists: string[][]) => {
  const n = new Map<string, number>();
  for (const l of lists) for (const x of new Set(l)) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n);
};

/** What the captain sees. Totals only, and no budgets. */
export function totals(golfers: Who[]): SurveyTotals {
  const s = golfers.flatMap((g) => (g.survey ? [g.survey] : []));
  return {
    replies: golfers.filter((g) => g.answeredAt).length,
    where: count(s.map((x) => x.where)), prio: count(s.map((x) => x.prio)), level: count(s.map((x) => x.level)),
    food: s.map((x) => x.food).filter(Boolean),
  };
}

/** Every allergy anyone gave, the captain's own words first. Leaves out repeats, never anything else. */
export function allFood(captain: unknown, food: string[]): string {
  let out = typeof captain === "string" ? captain.trim() : "";
  for (const f of food) if (!out.toLowerCase().includes(f.toLowerCase())) out = out ? `${out}; ${f}` : f;
  return out;
}

/** The captain's own setup answers win. The group fills in whatever they left blank. */
export function combine(mine: Answers, golfers: Who[]): Answers {
  const t = totals(golfers), out: Answers = { ...mine };
  if (!golfers.some((g) => g.survey)) return out;

  if (!out.where && !out.mustPlay) {
    const open = t.where.find((x) => x.name === ANYWHERE)?.n ?? 0, named = t.where.filter((x) => x.name !== ANYWHERE), top = named[0]?.n ?? 0;
    // One person's pick doesn't sit next to a place half the group wants.
    const bar = top > 1 ? Math.max(2, Math.ceil(top / 3)) : 1;
    if (!named.length || open > golfers.filter((g) => g.survey).length / 2) { if (open) out.where = [ANYWHERE]; }
    else out.where = named.filter((x) => x.n >= bar).slice(0, MAX_PLACES).map((x) => x.name);
  }
  if (!out.prio && t.prio.length) out.prio = t.prio.slice(0, MAX_PRIO).map((x) => x.name);
  if (!out.level && t.level.length) out.level = t.level.map((x) => x.name);
  const food = allFood(mine.food, t.food);
  if (food) out.food = food;

  // A number at least three in four can meet. An average would price out half of them.
  const money = golfers.flatMap((g) => (g.maxBudget ? [g.maxBudget] : [])).sort((a, b) => a - b);
  if (out.target == null && money.length >= MIN_BUDGETS) out.target = Math.max(500, Math.floor(money[Math.floor((money.length - 1) * 0.25)] / 50) * 50);
  return out;
}
