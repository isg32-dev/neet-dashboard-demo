/**
 * Builds ClosingRankSummary rows from published cutoffs (design/04 §6.2 steps 1–2). Pure: the caller
 * loads the active cutoffs for one counselling + course and writes the result in one transaction
 * after every publish or rollback.
 */
import { weightedClosing } from "./chance";

export type CutoffForSummary = {
  collegeId: string;
  seatTypeId: string;
  categoryId: string;
  pwd: boolean;
  year: number;
  roundCode: string;
  roundOrder: number;
  isStray: boolean;
  closingRank: number;
};

export type SummaryRow = {
  collegeId: string;
  seatTypeId: string;
  categoryId: string;
  pwd: boolean;
  mainClosing: number;
  mainRoundCode: string;
  strayClosing: number | null;
  yearsUsed: number;
  /** { rounds: [{ code, isStray, byYear: { "2026": 5400 } , weighted }] } for the expanded result row */
  detail: { rounds: { code: string; isStray: boolean; byYear: Record<string, number>; weighted: number | null }[] };
};

/**
 * One row per college × seat type × category × PwD that has main-round data.
 * - Per year and round, the closing rank is taken as published (if a file had duplicates, the
 *   largest closing rank wins: the most generous reading).
 * - Weighted closing per round = weighted average over years with data; the weights are re-scaled.
 * - "C" = the weighted closing of the latest main round (highest round order, not stray) with data.
 * - Keys with only stray-round data are left out (the predictor footnotes them as "no past data").
 */
export function buildSummaries(cutoffs: CutoffForSummary[], yearWeights: Record<string, number>): SummaryRow[] {
  type Round = { code: string; order: number; isStray: boolean; byYear: Record<string, number> };
  const groups = new Map<string, { key: Omit<SummaryRow, "mainClosing" | "mainRoundCode" | "strayClosing" | "yearsUsed" | "detail">; rounds: Map<string, Round> }>();

  for (const c of cutoffs) {
    const k = `${c.collegeId}|${c.seatTypeId}|${c.categoryId}|${c.pwd}`;
    let g = groups.get(k);
    if (!g) {
      g = { key: { collegeId: c.collegeId, seatTypeId: c.seatTypeId, categoryId: c.categoryId, pwd: c.pwd }, rounds: new Map() };
      groups.set(k, g);
    }
    let r = g.rounds.get(c.roundCode);
    if (!r) {
      r = { code: c.roundCode, order: c.roundOrder, isStray: c.isStray, byYear: {} };
      g.rounds.set(c.roundCode, r);
    }
    const y = String(c.year);
    r.byYear[y] = Math.max(r.byYear[y] ?? 0, c.closingRank);
  }

  const out: SummaryRow[] = [];
  for (const g of groups.values()) {
    const rounds = [...g.rounds.values()]
      .sort((a, b) => a.order - b.order)
      .map((r) => ({ ...r, weighted: weightedClosing(r.byYear, yearWeights) }));
    const main = rounds.filter((r) => !r.isStray && r.weighted != null).at(-1);
    if (!main) continue;
    const stray = rounds.filter((r) => r.isStray && r.weighted != null).at(-1);
    const yearsUsed = Object.keys(main.byYear).filter((y) => (yearWeights[y] ?? 0) > 0).length;
    out.push({
      ...g.key,
      mainClosing: main.weighted!,
      mainRoundCode: main.code,
      strayClosing: stray?.weighted ?? null,
      yearsUsed,
      detail: { rounds: rounds.map(({ code, isStray, byYear, weighted }) => ({ code, isStray, byYear, weighted })) },
    });
  }
  return out;
}
