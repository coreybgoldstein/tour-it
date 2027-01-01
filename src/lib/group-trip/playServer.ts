import "server-only";
import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { shiftDay, todayIn } from "./deadline";
import { MONEY_KINDS, roundsFrom, type Money, type PlayView } from "./play";
import { ApiError, cleanDate, cleanName, type GolferRow, type OptionRow, type TripRow } from "./server";
import type { PlanView } from "./types";

const db = () => createAdminClient();
function ok<T>(r: { data: T; error: { message: string } | null }): T { if (r.error) throw new Error(r.error.message); return r.data; }
type MoneyRow = Omit<Money, "from" | "to" | "mine"> & { fromIds: string[]; toIds: string[]; addedBy: string };
export const isOver = (end: string) => !!end && todayIn("America/Los_Angeles") > end;

/** `me` is the golfer looking, and `all` is the captain, who can take anything off. */
export async function playView(t: TripRow, o: OptionRow | null, plan: PlanView | null, me: string | null, all: boolean): Promise<PlayView | null> {
  if (t.status !== "LOCKED" || !o) return null;
  const at = (table: string) => db().from(table).select("*").eq("tripId", t.id).eq("optionId", o.id);
  const [s, m] = await Promise.all([at("GroupTripScore"), at("GroupTripMoney").order("createdAt")]);
  const rounds = roundsFrom(plan, o.courses);
  return {
    rounds, over: isOver(o.endDate),
    scores: (ok(s) as { golferId: string; round: string; gross: number }[]).map(({ golferId, round, gross }) => ({ golferId, round, gross })),
    money: (ok(m) as MoneyRow[]).map((x) => ({ id: x.id, kind: x.kind, title: x.title, amount: x.amount, from: x.fromIds, to: x.toIds, paid: x.paid, due: x.due, mine: all || x.addedBy === me })),
  };
}

/** One change, from the captain or anyone on the trip. `me` is who's making it. */
export async function play(t: TripRow, golfers: GolferRow[], view: PlayView, me: string, captain: boolean, b: Record<string, unknown>) {
  const o = t.pickedOptionId!, on = (v: unknown) => golfers.some((g) => g.id === v);
  const crew = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter(on))] as string[] : []);
  const row = () => { const m = view.money.find((x) => x.id === b.id); if (!m) throw new ApiError(404, "That's already gone. Refresh to see the latest."); return m; };
  const at = { tripId: t.id, optionId: o };

  if (b.op === "score") {
    if (!on(b.golferId) || !view.rounds.some((r) => r.key === b.round)) throw new ApiError(400, "That round changed. Refresh and try again.");
    if (b.gross === null) { ok(await db().from("GroupTripScore").delete().match({ ...at, golferId: b.golferId, round: b.round })); return; }
    if (typeof b.gross !== "number" || !Number.isInteger(b.gross) || b.gross < 25 || b.gross > 200) throw new ApiError(400, "Scores go from 25 to 200.");
    ok(await db().from("GroupTripScore").upsert({ id: randomUUID(), ...at, golferId: b.golferId, round: b.round, gross: b.gross, updatedAt: new Date().toISOString() }, { onConflict: "golferId,optionId,round" }));
    return;
  }
  if (b.op === "money") {
    const kind = MONEY_KINDS.find((k) => k === b.kind), title = cleanName(b.title, 60), from = crew(b.from), to = crew(b.to);
    if (!kind) throw new ApiError(400, "Bad request.");
    if (kind === "DUE" && !captain) throw new ApiError(403, "Only the captain can add a payment everyone owes.");
    if (!title) throw new ApiError(400, "Say what it was for.");
    if (typeof b.amount !== "number" || !Number.isFinite(b.amount) || b.amount < 1 || b.amount > 50_000) throw new ApiError(400, "Add an amount in dollars.");
    if (!from.length || (kind !== "DUE" && !to.length)) throw new ApiError(400, kind === "GAME" ? "Pick who won and who lost." : "Pick who's in on it.");
    if (kind === "GAME" && from.some((x) => to.includes(x))) throw new ApiError(400, "Someone can't win and lose the same bet.");
    if (kind === "PAID" && (from.length !== 1 || to.length !== 1 || from[0] === to[0])) throw new ApiError(400, "Pick who paid who.");
    if (kind === "SPENT" && to.length !== 1) throw new ApiError(400, "Pick who paid.");
    if (view.money.length >= 200) throw new ApiError(409, "That's a lot of bets. Take a few off first.");
    ok(await db().from("GroupTripMoney").insert({ id: randomUUID(), ...at, kind, title, amount: Math.round(b.amount), fromIds: from, toIds: kind === "DUE" ? [] : to, paid: [], due: kind === "DUE" ? cleanDate(b.due) : null, addedBy: me }));
    return;
  }
  if (b.op === "remove") {
    if (!row().mine) throw new ApiError(403, "Only the captain or whoever added it can take it off.");
    ok(await db().from("GroupTripMoney").delete().match({ ...at, id: b.id }));
    return;
  }
  if (b.op === "paid") {
    const m = row(), who = String(b.golferId);
    if (m.kind !== "DUE" || !m.from.includes(who)) throw new ApiError(400, "They don't owe that one.");
    if (!captain && who !== me) throw new ApiError(403, "You can only mark your own.");
    ok(await db().from("GroupTripMoney").update({ paid: b.paid === true ? [...new Set([...m.paid, who])] : m.paid.filter((x) => x !== who) }).match({ ...at, id: m.id }));
    return;
  }
  throw new ApiError(400, "Bad request.");
}

/** The same crew and the same answers, a year on. Comes back as a fresh setup. */
export function nextYear(t: TripRow) {
  const name = t.name.replace(/\s*\b20\d\d\b\s*$/, "").slice(0, 50), ahead = t.windows.filter((w) => w.start && w.end).slice(0, 3);
  // 364 days keeps the same days of the week.
  const windows = ahead.map((w) => ({ id: randomUUID().slice(0, 8), start: shiftDay(w.start, 364), end: shiftDay(w.end, 364) }));
  const year = windows[0]?.start.slice(0, 4);
  return { name: year ? `${name} ${year}` : name, windows };
}
