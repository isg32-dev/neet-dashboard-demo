// Rules from design/03 A10 and the ImportPreview wireframe. All codes and ranks are fake test values.
import { describe, expect, it } from "vitest";

import type { Cell, RawRow } from "./excel";
import { parseRank, previousKey, publishableCount, validateCutoffs, validateMarksRank, validateSeatMatrix, type RefData } from "./validate";

const ref: RefData = {
  collegeCodes: new Map([["TEST01", "college-1"], ["TEST02", "college-2"]]),
  seatTypes: ["AIQ", "DEEMED"],
  categories: ["GN", "EWS", "OBC-NCL", "SC", "ST"],
};
const scope = { course: "MBBS" as const, year: 2026 };

let n = 1;
const row = (values: Record<string, Cell>): RawRow => ({
  row: ++n,
  values: { college_code: "TEST01", seat_type: "AIQ", category: "GN", pwd: "N", opening_rank: 100, closing_rank: 500, ...values },
});
const issues = (r: { issues: { message: string }[] }) => r.issues.map((i) => i.message);

describe("validateCutoffs: errors (must be fixed)", () => {
  it.each([
    [{ college_code: null }, "Missing college code"],
    [{ closing_rank: "12,4OO" }, "Closing rank is not a number"],
    [{ closing_rank: null }, "Missing closing rank"],
    [{ opening_rank: "abc" }, "Opening rank is not a number"],
    [{ category: "OBC" }, "Unknown category: use OBC-NCL"],
    [{ category: "XYZ" }, "Unknown category XYZ"],
    [{ seat_type: "IPQ" }, "Seat type IPQ is not set up for this counselling"],
    [{ pwd: "maybe" }, "PwD must be Y or N"],
    [{ pwd: null }, "PwD must be Y or N"],
    [{ course: "BDS" }, "Course is BDS but this upload is for MBBS"],
  ])("%o → %s", (values, message) => {
    const p = validateCutoffs([row(values)], ref, scope);
    expect(p.errors).toHaveLength(1);
    expect(issues(p.errors[0])).toContain(message);
  });

  it("reports every problem on a row, not just the first", () => {
    const p = validateCutoffs([row({ category: "XYZ", seat_type: "IPQ" })], ref, scope);
    expect(issues(p.errors[0])).toHaveLength(2);
  });
});

describe("validateCutoffs: unmatched colleges", () => {
  it("groups rows with an unknown college code by code", () => {
    const p = validateCutoffs([row({ college_code: "NEW99", college_name: "Test New College" }), row({ college_code: "new99", category: "SC" })], ref, scope);
    expect(p.unmatched).toEqual([{ code: "NEW99", name: "Test New College", rows: [expect.any(Number), expect.any(Number)] }]);
    expect(p.unmatchedRows).toHaveLength(2);
    expect(p.valid).toHaveLength(0);
  });
});

describe("validateCutoffs: warnings (can still publish)", () => {
  it("flags closing rank lower than opening rank", () => {
    const p = validateCutoffs([row({ opening_rank: 900, closing_rank: 500 })], ref, scope);
    expect(issues(p.warnings[0])).toContain("Closing rank is lower than opening rank");
  });

  it("flags a change of more than 50% from last year", () => {
    const last = new Map([[previousKey("college-1", "AIQ", "GN", false), 300]]);
    const p = validateCutoffs([row({ closing_rank: 500 })], ref, scope, last);
    expect(issues(p.warnings[0])).toContain("Closing rank changed by more than 50% from 2025 (was 300)");
    expect(validateCutoffs([row({ closing_rank: 440 })], ref, scope, last).valid).toHaveLength(1);
  });

  it("flags duplicate rows after the first", () => {
    const first = row({});
    const p = validateCutoffs([first, row({})], ref, scope);
    expect(p.valid).toHaveLength(1);
    expect(issues(p.warnings[0])).toEqual([`Duplicate of row ${first.row}`]);
  });
});

describe("validateCutoffs: totals", () => {
  it("puts every row in exactly one bucket, and publishable = valid + warnings", () => {
    const rows = [row({}), row({ category: "SC" }), row({ closing_rank: "x" }), row({ college_code: "NEW99" }), row({ category: "ST", opening_rank: 900 })];
    const p = validateCutoffs(rows, ref, scope);
    expect(p.valid.length + p.warnings.length + p.errors.length + p.unmatchedRows.length).toBe(p.total);
    expect([p.valid.length, p.warnings.length, p.errors.length, p.unmatchedRows.length]).toEqual([2, 1, 1, 1]);
    expect(publishableCount(p)).toBe(3);
  });

  it("normalises codes: case-insensitive category/seat type, canonical category spelling kept", () => {
    const p = validateCutoffs([row({ category: "obc-ncl", seat_type: "deemed", pwd: "yes" })], ref, scope);
    expect(p.valid[0]).toMatchObject({ category: "OBC-NCL", seatType: "DEEMED", pwd: true, collegeId: "college-1" });
  });
});

describe("parseRank", () => {
  it("accepts Indian digit grouping", () => {
    expect(parseRank("1,05,000")).toBe(105000);
  });
  it("rejects zero, negatives, decimals and letters", () => {
    for (const v of [0, -5, 12.5, "12O", "1.5"]) expect(parseRank(v)).toBe("invalid");
  });
});

describe("validateSeatMatrix", () => {
  const seatRow = (values: Record<string, Cell>): RawRow => ({
    row: ++n,
    values: { college_code: "TEST01", seat_type: "AIQ", category: "GN", pwd: "N", seats: 10, ...values },
  });
  it("needs a whole number of seats, zero allowed", () => {
    expect(validateSeatMatrix([seatRow({ seats: 0 })], ref, scope).valid).toHaveLength(1);
    expect(issues(validateSeatMatrix([seatRow({ seats: "ten" })], ref, scope).errors[0])).toContain("Seats must be a whole number");
    expect(issues(validateSeatMatrix([seatRow({ seats: null })], ref, scope).errors[0])).toContain("Missing seats");
  });
  it("shares the key-field checks with cutoffs", () => {
    expect(issues(validateSeatMatrix([seatRow({ category: "OBC" })], ref, scope).errors[0])).toContain("Unknown category: use OBC-NCL");
  });
});

describe("validateMarksRank", () => {
  const mr = (score: Cell, rank: Cell): RawRow => ({ row: ++n, values: { score, rank } });
  it("checks score range and rank format", () => {
    const p = validateMarksRank([mr(721, 1), mr(-181, 1), mr(600, "x"), mr(600, 10000)]);
    expect(p.errors).toHaveLength(3);
    expect(p.valid).toHaveLength(1);
  });
  it("warns when a lower score has a better rank than a higher score", () => {
    const p = validateMarksRank([mr(600, 10000), mr(590, 9000)]);
    expect(p.warnings).toHaveLength(1);
    expect(issues(p.warnings[0])[0]).toMatch(/better than score 600/);
  });
  it("warns on a duplicate score", () => {
    const p = validateMarksRank([mr(600, 10000), mr(600, 10050)]);
    expect(p.warnings).toHaveLength(1);
  });
});
