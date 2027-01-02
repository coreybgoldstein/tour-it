export const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
/** Every price is built from pieces rounded like this, so what's on screen adds up. */
export const near25 = (n: number) => Math.round(n / 25) * 25;
/** Ballpark: rounded to $25 so it never looks more exact than it is. */
export const about = (n: number) => "~$" + near25(n).toLocaleString("en-US");
export const likely = (n: number) =>
  `${usd(Math.round((n * 0.85) / 50) * 50)} to ${usd(Math.round((n * 1.2) / 50) * 50)}`;

const noon = (iso: string) => new Date(iso + "T12:00:00");
export const day = (iso: string, o: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) =>
  noon(iso).toLocaleDateString("en-US", o);
export const span = (start: string, end: string) =>
  start && end ? `${day(start)} to ${start.slice(0, 7) === end.slice(0, 7) ? +end.slice(8) : day(end)}` : "Dates open";
/** "Jul 7 to 12 or Jul 14 to 19" when the group still has to settle it. */
export const whenText = (ws: { start: string; end: string }[], start: string, end: string) => {
  const open = ws.filter((w) => w.start && w.end);
  return open.length < 2 ? span(start, end) : open.length === 2 ? open.map((w) => span(w.start, w.end)).join(" or ") : `${open.length} dates to choose from`;
};
export const addDays = (iso: string, n: number) => {
  const d = noon(iso);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const nightsBetween = (start: string, end: string) =>
  start && end ? Math.max(1, Math.round((noon(end).getTime() - noon(start).getTime()) / 864e5)) : 3;

/** A quick look before we send it. The server has the final say. */
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
