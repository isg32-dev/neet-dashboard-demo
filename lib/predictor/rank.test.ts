// Cases from design/04 §6.1. Fixture numbers are made up and only used here.
import { describe, expect, it } from "vitest";

import { predictRank, rankForScore, type MarksRankTable } from "./rank";

const points = [
  { score: 600, rank: 10000 },
  { score: 590, rank: 12000 },
  { score: 580, rank: 15000 },
];

describe("rankForScore", () => {
  it("uses the exact score when the table has it", () => {
    expect(rankForScore(points, 590)).toBe(12000);
  });
  it("estimates between the two nearest scores (step 1)", () => {
    expect(rankForScore(points, 595)).toBe(11000);
    expect(rankForScore(points, 584)).toBe(13800);
  });
  it("clamps outside the table", () => {
    expect(rankForScore(points, 700)).toBe(10000);
    expect(rankForScore(points, 100)).toBe(15000);
  });
  it("returns null for an empty table", () => {
    expect(rankForScore([], 500)).toBeNull();
  });
});

const t = (year: number, rank: number, totalCandidates: number | null = null): MarksRankTable => ({
  year,
  totalCandidates,
  points: [{ score: 600, rank }],
});

describe("predictRank", () => {
  const base = { yearWeights: { "2026": 0.5, "2025": 0.3, "2024": 0.2 }, rankMargin: 1500, expectedCandidates: null };

  it("takes the weighted average across years (step 3)", () => {
    const r = predictRank(600, [t(2026, 10000), t(2025, 12000), t(2024, 15000)], base)!;
    expect(r.expected).toBe(11600); // 0.5×10000 + 0.3×12000 + 0.2×15000
    expect(r.yearsUsed).toEqual([2026, 2025, 2024]);
  });

  it("skips a year with no data and re-scales the weights", () => {
    const r = predictRank(600, [t(2025, 12000), t(2024, 15000)], base)!;
    expect(r.expected).toBe(13200); // (0.3×12000 + 0.2×15000) / 0.5
  });

  it("ignores years whose weight is zero or missing", () => {
    const r = predictRank(600, [t(2026, 10000), t(2023, 99999)], base)!;
    expect(r.expected).toBe(10000);
  });

  it("scales each year by this year's expected candidates (step 2)", () => {
    const r = predictRank(600, [t(2026, 10000, 1_000_000)], { ...base, expectedCandidates: 2_000_000 })!;
    expect(r.expected).toBe(20000);
  });

  it("gives the range as expected ± margin, rounded to the nearest 100", () => {
    const r = predictRank(600, [t(2026, 11640)], base)!;
    expect([r.low, r.high]).toEqual([10100, 13100]);
  });

  it("never gives a range below rank 1", () => {
    const r = predictRank(600, [t(2026, 300)], base)!;
    expect(r.low).toBe(1);
  });

  it("computes percentile as (1 − expected ÷ total) × 100 (step 4)", () => {
    const r = predictRank(600, [t(2026, 20000, 2_000_000)], base)!;
    expect(r.percentile).toBe(99);
  });

  it("returns null when no enabled year has data", () => {
    expect(predictRank(600, [], base)).toBeNull();
  });
});
