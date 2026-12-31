// The chance a team is home while a group is in town, for trips booked before
// the schedule is out. Counted from real past schedules: every stretch of N
// days in a season, and how often it had at least one home game.
//   MLB  2021 to 2025, Retrosheet        NBA  2003 to 2015, FiveThirtyEight
//   NFL  2021 to 2025, nflverse, by weekday
// NHL and college basketball lean on the NBA pattern, adjusted for how many
// home games they play. College football is about 6.5 home Saturdays in 14.
export type League = "nfl" | "cfb" | "nba" | "hoops" | "mlb" | "nhl";

/** Index 0 is a one-day trip. Second list is two teams sharing a town. */
const MLB = [[0.428, 0.52, 0.588, 0.656, 0.722, 0.783, 0.842, 0.901, 0.939, 0.957], [0.83, 0.943, 0.961, 0.976, 0.988, 0.992, 0.994, 0.997, 0.999, 1]];
const NBA = [[0.241, 0.479, 0.633, 0.739, 0.811, 0.862, 0.902, 0.93, 0.95, 0.966], [0.425, 0.732, 0.845, 0.912, 0.944, 0.962, 0.974, 0.982, 0.986, 0.99]];
/** Sunday first. */
const NFL_DAY = [0.379, 0.034, 0.001, 0.001, 0.033, 0.001, 0.015];

/** Regular season, first and last day as MMDD. Playoffs aren't counted. */
const SEASON: Record<League, [number, number]> = { nfl: [909, 110], cfb: [829, 1130], nba: [1020, 412], hoops: [1103, 307], mlb: [326, 927], nhl: [1001, 411] };

/**
 * MLB locked its players out on Dec 1, 2026, so 2027 games aren't certain.
 * Set this to "none" once there's a deal.
 */
export const MLB_LOCKOUT_YEAR = "2027";

const lessOften = (p: number, by: number) => 1 - (1 - p) ** by;

/** Whole percent to the nearest 5, or null when the team isn't playing then. */
export function homeGameOdds(league: League, start: string, end: string, teams = 1): number | null {
  if (!start) return null;
  const [from, to] = SEASON[league];
  const days: number[] = [];
  const last = Date.parse(`${end || start}T00:00:00Z`);
  for (let t = Date.parse(`${start}T00:00:00Z`); t <= last && days.length < 10; t += 864e5) {
    const d = new Date(t), md = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
    if (from <= to ? md >= from && md <= to : md >= from || md <= to) days.push(d.getUTCDay());
  }
  if (!days.length) return null;
  const n = days.length - 1, pair = Math.min(teams, 2) - 1;
  const p = league === "mlb" ? MLB[pair][n]
    : league === "nba" ? NBA[pair][n]
    : league === "nhl" ? lessOften(NBA[pair][n], 0.913)
    : league === "hoops" ? lessOften(NBA[0][n], 0.493 * teams)
    : league === "nfl" ? Math.min(0.95, days.reduce((s, d) => s + NFL_DAY[d], 0))
    : days.includes(6) ? 0.47 : 0;
  // Under 10% isn't something to plan a trip around.
  return p < 0.1 ? null : Math.min(95, Math.round(p * 20) * 5);
}
