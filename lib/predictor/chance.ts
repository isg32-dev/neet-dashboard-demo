/**
 * College predictor chance buckets (design/04 §6.2). The weighted closing ranks come
 * precomputed from ClosingRankSummary; this decides the badge and the reason line.
 */
export type Chance = "good" | "may" | "tough";

export type ChanceInput = {
  rank: number;
  /** "C": weighted closing rank of the latest main round with data */
  mainClosing: number;
  mainRoundCode: string;
  strayClosing: number | null;
};

export type ChanceResult = { chance: Chance; reason: string };

export function chanceFor(
  { rank, mainClosing, mainRoundCode, strayClosing }: ChanceInput,
  { goodPct, mayPct }: { goodPct: number; mayPct: number },
): ChanceResult {
  const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);
  if (rank <= (goodPct / 100) * mainClosing)
    return { chance: "good", reason: `Closed at ${fmt(mainClosing)} in ${mainRoundCode}` };
  if (rank <= (mayPct / 100) * mainClosing)
    return { chance: "may", reason: `Closed at ${fmt(mainClosing)} in ${mainRoundCode}` };
  if (strayClosing != null && rank <= strayClosing)
    return { chance: "may", reason: `Closed at ${fmt(strayClosing)} in the stray round` };
  return { chance: "tough", reason: `Closed at ${fmt(mainClosing)} in ${mainRoundCode}` };
}

/** Weighted average across years; years without data are skipped and the weights re-scaled. */
export function weightedClosing(byYear: Record<string, number | undefined>, yearWeights: Record<string, number>) {
  let sum = 0;
  let w = 0;
  for (const [year, weight] of Object.entries(yearWeights)) {
    const v = byYear[year];
    if (v == null || weight <= 0) continue;
    sum += v * weight;
    w += weight;
  }
  return w === 0 ? null : Math.round(sum / w);
}

const ORDER: Record<Chance, number> = { good: 0, may: 1, tough: 2 };
/** Sort by chance group, then by C (most competitive first). */
export const byChanceThenClosing = <T extends { chance: Chance; mainClosing: number }>(a: T, b: T) =>
  ORDER[a.chance] - ORDER[b.chance] || a.mainClosing - b.mainClosing;
