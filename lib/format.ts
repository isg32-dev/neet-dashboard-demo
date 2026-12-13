/** Ranks, fees and counts use Indian digit grouping: 1,05,000. */
export const formatNumber = (n: number) => new Intl.NumberFormat("en-IN").format(n);

export const formatRupees = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/** Dates are always shown in IST: "12 Aug 2027, 5:00 PM". */
export const formatDateTime = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);

export const formatDate = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" }).format(d);

/** YYYY-MM-DD of a moment in IST, for <input type="date"> values. */
export function isoDateIst(d: Date): string {
  return new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
}
