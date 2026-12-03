// Cases from design/04 §6.2 (defaults: Good 90%, May get 115%).
import { describe, expect, it } from "vitest";

import { byChanceThenClosing, chanceFor, weightedClosing } from "./chance";

const settings = { goodPct: 90, mayPct: 115 };
const at = (rank: number, strayClosing: number | null = null) =>
  chanceFor({ rank, mainClosing: 10000, mainRoundCode: "R2", strayClosing }, settings);

describe("chanceFor", () => {
  it("is Good when rank ≤ Good% × C, boundary included", () => {
    expect(at(9000).chance).toBe("good");
    expect(at(9001).chance).toBe("may");
  });
  it("is May get when rank ≤ MayGet% × C, boundary included", () => {
    expect(at(11500).chance).toBe("may");
    expect(at(11501).chance).toBe("tough");
  });
  it("is May get when rank is within the stray-round closing rank", () => {
    const r = at(14000, 15000);
    expect(r.chance).toBe("may");
    expect(r.reason).toContain("stray round");
  });
  it("is Tough otherwise", () => {
    expect(at(20000, 15000).chance).toBe("tough");
  });
  it("uses the thresholds passed in, not fixed numbers", () => {
    expect(chanceFor({ rank: 9500, mainClosing: 10000, mainRoundCode: "R1", strayClosing: null }, { goodPct: 95, mayPct: 115 }).chance).toBe("good");
  });
  it("explains the badge with the closing rank in Indian digit grouping", () => {
    const r = chanceFor({ rank: 50000, mainClosing: 105000, mainRoundCode: "R3", strayClosing: null }, settings);
    expect(r.reason).toBe("Closed at 1,05,000 in R3");
  });
});

describe("weightedClosing", () => {
  const w = { "2026": 0.5, "2025": 0.3, "2024": 0.2 };
  it("averages across years by weight", () => {
    expect(weightedClosing({ "2026": 10000, "2025": 12000, "2024": 15000 }, w)).toBe(11600);
  });
  it("skips years with no data and re-scales", () => {
    expect(weightedClosing({ "2026": 10000, "2024": 15000 }, w)).toBe(11429); // (5000+3000)/0.7
  });
  it("is null when no year has data", () => {
    expect(weightedClosing({}, w)).toBeNull();
  });
});

describe("byChanceThenClosing", () => {
  it("sorts by chance group, then by C with the most competitive first", () => {
    const rows = [
      { id: "a", chance: "tough" as const, mainClosing: 100 },
      { id: "b", chance: "good" as const, mainClosing: 9000 },
      { id: "c", chance: "may" as const, mainClosing: 500 },
      { id: "d", chance: "good" as const, mainClosing: 3000 },
    ];
    expect(rows.sort(byChanceThenClosing).map((r) => r.id)).toEqual(["d", "b", "c", "a"]);
  });
});
