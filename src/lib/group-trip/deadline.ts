// The vote deadline is a calendar day. It closes once that day is over
// everywhere in the US, so nobody on the West Coast loses an evening.
const ZONE = "America/Los_Angeles";

/** Today as YYYY-MM-DD in a time zone. */
export function todayIn(zone = ZONE, at = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}

/** YYYY-MM-DD plus n days. */
export function shiftDay(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** True once the deadline day has ended on the West Coast. */
export const voteClosed = (deadline: string | null, at = new Date()) => !!deadline && todayIn(ZONE, at) > deadline;
