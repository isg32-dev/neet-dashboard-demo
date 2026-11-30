/**
 * Rank predictor (design/04 §6.1). Pure functions: the caller loads the marks-vs-rank
 * tables and settings and passes them in.
 */
export type MarksRankTable = {
  year: number;
  totalCandidates: number | null;
  /** score → rank, any order */
  points: { score: number; rank: number }[];
};

/** Rank for a score, linearly estimated between the two nearest scores when it isn't in the table. */
export function rankForScore(points: MarksRankTable["points"], score: number): number | null {
  if (points.length === 0) return null;
  const sorted = [...points].sort((a, b) => b.score - a.score); // high score → low rank
  const exact = sorted.find((p) => p.score === score);
  if (exact) return exact.rank;
  if (score >= sorted[0].score) return sorted[0].rank;
  const last = sorted[sorted.length - 1];
  if (score <= last.score) return last.rank;
  const hiIdx = sorted.findIndex((p) => p.score < score);
  const hi = sorted[hiIdx - 1]; // score above
  const lo = sorted[hiIdx]; // score below
  const t = (hi.score - score) / (hi.score - lo.score);
  return Math.round(hi.rank + t * (lo.rank - hi.rank));
}

export type RankPrediction = {
  expected: number;
  low: number;
  high: number;
  percentile: number | null;
  yearsUsed: number[];
};

export function predictRank(
  score: number,
  tables: MarksRankTable[],
  settings: { yearWeights: Record<string, number>; rankMargin: number; expectedCandidates: number | null },
): RankPrediction | null {
  let weighted = 0;
  let weightSum = 0;
  const yearsUsed: number[] = [];
  for (const t of tables) {
    const w = settings.yearWeights[String(t.year)] ?? 0;
    if (w <= 0) continue;
    let r = rankForScore(t.points, score);
    if (r == null) continue;
    if (settings.expectedCandidates && t.totalCandidates) r = (r * settings.expectedCandidates) / t.totalCandidates;
    weighted += r * w;
    weightSum += w;
    yearsUsed.push(t.year);
  }
  if (weightSum === 0) return null; // years with no data are skipped and weights re-scaled
  const expected = Math.max(1, Math.round(weighted / weightSum));
  const round100 = (n: number) => Math.round(n / 100) * 100;
  const total = settings.expectedCandidates ?? tables.find((t) => t.totalCandidates)?.totalCandidates ?? null;
  return {
    expected,
    low: Math.max(1, round100(expected - settings.rankMargin)),
    high: round100(expected + settings.rankMargin),
    percentile: total ? Math.round((1 - expected / total) * 10000) / 100 : null,
    yearsUsed,
  };
}
