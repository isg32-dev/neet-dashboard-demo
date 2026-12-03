import { afterEach, describe, expect, it, vi } from "vitest";

import { defaultYearWeights } from "./defaults";

afterEach(() => vi.useRealTimers());

describe("defaultYearWeights", () => {
  it("covers the last three data years (50/30/20) whatever today's date is", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-03-01"));
    expect(defaultYearWeights()).toEqual({ "2026": 0.5, "2025": 0.3, "2024": 0.2 });
  });
});
