import { describe, expect, it } from "vitest";

import { buildSummaries, type CutoffForSummary } from "./summary";

const weights = { "2026": 0.5, "2025": 0.3, "2024": 0.2 };
const ROUNDS = { R1: 1, R2: 2, R3: 3, STRAY: 4 } as const;
const c = (year: number, round: keyof typeof ROUNDS, closingRank: number, over: Partial<CutoffForSummary> = {}): CutoffForSummary => ({
  collegeId: "TEST-COLLEGE",
  seatTypeId: "TEST-SEAT",
  categoryId: "TEST-CAT",
  pwd: false,
  year,
  roundCode: round,
  roundOrder: ROUNDS[round],
  isStray: round === "STRAY",
  closingRank,
  ...over,
});

describe("buildSummaries", () => {
  it("uses the latest main round with data as C", () => {
    const [s] = buildSummaries([c(2026, "R1", 8000), c(2026, "R2", 9000), c(2025, "R2", 10000)], weights);
    expect(s.mainRoundCode).toBe("R2");
    expect(s.mainClosing).toBe(9375); // (0.5×9000 + 0.3×10000) / 0.8
    expect(s.yearsUsed).toBe(2);
    expect(s.strayClosing).toBeNull();
  });

  it("keeps the stray round separately", () => {
    const [s] = buildSummaries([c(2026, "R2", 9000), c(2026, "STRAY", 20000)], weights);
    expect(s.mainRoundCode).toBe("R2");
    expect(s.strayClosing).toBe(20000);
  });

  it("leaves out keys that only have stray-round data", () => {
    expect(buildSummaries([c(2026, "STRAY", 20000)], weights)).toEqual([]);
  });

  it("takes the larger closing rank when a year and round repeat", () => {
    const [s] = buildSummaries([c(2026, "R1", 8000), c(2026, "R1", 8500)], weights);
    expect(s.mainClosing).toBe(8500);
  });

  it("makes one row per college × seat type × category × PwD", () => {
    const rows = buildSummaries([c(2026, "R1", 8000), c(2026, "R1", 30000, { pwd: true }), c(2026, "R1", 12000, { categoryId: "TEST-CAT-2" })], weights);
    expect(rows).toHaveLength(3);
  });

  it("lists every round in detail, in round order", () => {
    const [s] = buildSummaries([c(2026, "STRAY", 20000), c(2026, "R1", 8000)], weights);
    expect(s.detail.rounds.map((r) => r.code)).toEqual(["R1", "STRAY"]);
  });
});
