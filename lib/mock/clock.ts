// MOCK — see MOCKDATA.md
/** Fixed "now" for demo data: 20 Jul 2027, 10:00 IST (mid counselling season). Real code uses new Date(). */
export const MOCK_NOW = new Date("2027-07-20T04:30:00.000Z");

export const daysFromNow = (d: number, hourIst = 10, minute = 0) => {
  const t = new Date(MOCK_NOW);
  t.setUTCDate(t.getUTCDate() + d);
  t.setUTCHours(hourIst - 5, minute - 30, 0, 0);
  return t;
};
