import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";

import { buildTemplate, parseSheet } from "./excel";

async function sheet(rows: (string | number | null)[][]) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data");
  rows.forEach((r) => ws.addRow(r));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

describe("buildTemplate + parseSheet", () => {
  it("round-trips: the template's example row parses back", async () => {
    const buf = await buildTemplate("cutoff", "MCC AIQ · 2026 · R1 · MBBS");
    const parsed = await parseSheet("cutoff", buf);
    expect(parsed.missingColumns).toEqual([]);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0]).toMatchObject({ row: 2, values: { college_code: "TEST01", closing_rank: 5400, pwd: "N" } });
  });

  it("adds a How to fill sheet", async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load((await buildTemplate("seat_matrix", "x")) as unknown as ArrayBuffer);
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Data", "How to fill"]);
  });
});

describe("parseSheet", () => {
  it("matches headers loosely and accepts common PDF spellings", async () => {
    const buf = await sheet([
      ["INSTITUTE CODE", "Quota", "Allotted Category", "PH", "closing_rank", "Remarks"],
      ["TEST01", "AIQ", "GN", "N", 500, "x"],
    ]);
    const p = await parseSheet("cutoff", buf);
    expect(p.missingColumns).toEqual([]);
    expect(p.unknownColumns).toEqual(["Remarks"]);
    expect(p.rows[0].values).toMatchObject({ college_code: "TEST01", seat_type: "AIQ", category: "GN", pwd: "N", closing_rank: 500 });
  });

  it("reports missing required columns", async () => {
    const p = await parseSheet("marks_rank", await sheet([["Score"], [600]]));
    expect(p.missingColumns).toEqual(["All India rank"]);
  });

  it("skips blank rows and keeps spreadsheet row numbers", async () => {
    const p = await parseSheet("marks_rank", await sheet([["Score", "Rank"], [600, 10000], [null, null], [590, 12000]]));
    expect(p.rows.map((r) => r.row)).toEqual([2, 4]);
  });
});
