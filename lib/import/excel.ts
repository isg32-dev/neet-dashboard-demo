/**
 * Excel in and out for imports. No database access: callers pass reference data in and store results.
 */
import ExcelJS from "exceljs";

import { COLUMNS, headerIndex, normalizeHeader, type ImportKind } from "./columns";

export type Cell = string | number | null;
export type RawRow = { row: number; values: Record<string, Cell> };
export type ParsedSheet = { rows: RawRow[]; missingColumns: string[]; unknownColumns: string[] };

/** A blank template with headers, one example row and a "How to fill" sheet. */
export async function buildTemplate(kind: ImportKind, scopeLabel: string): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Data");
  const cols = COLUMNS[kind];
  ws.columns = cols.map((c) => ({ header: c.header, key: c.key, width: Math.max(14, c.header.length + 4) }));
  ws.getRow(1).font = { bold: true };
  ws.addRow(Object.fromEntries(cols.map((c) => [c.key, c.example])));
  ws.views = [{ state: "frozen", ySplit: 1 }];

  const help = wb.addWorksheet("How to fill");
  help.columns = [{ width: 20 }, { width: 12 }, { width: 60 }];
  help.addRow([`Import: ${kind.replace("_", " ")}`, "", scopeLabel]).font = { bold: true };
  help.addRow(["Replace row 2 of the Data sheet (it is an example). One row per line of the official PDF."]);
  help.addRow([]);
  help.addRow(["Column", "Required", "Notes"]).font = { bold: true };
  for (const c of cols) help.addRow([c.header, c.required ? "Yes" : "No", c.note ?? ""]);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

function cellValue(v: ExcelJS.CellValue): Cell {
  if (v == null) return null;
  if (typeof v === "number") return v;
  if (typeof v === "string") return v.trim() === "" ? null : v.trim();
  if (typeof v === "boolean") return v ? "Y" : "N";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "object") {
    if ("result" in v && v.result != null) return cellValue(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((t) => t.text).join("").trim() || null;
    if ("text" in v) return String(v.text).trim() || null;
  }
  return String(v);
}

/** Reads the first sheet. Row numbers are the spreadsheet's own (header = 1), for error messages. */
export async function parseSheet(kind: ImportKind, data: ArrayBuffer | Buffer): Promise<ParsedSheet> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(data as ArrayBuffer);
  const ws = wb.worksheets[0];
  if (!ws) return { rows: [], missingColumns: COLUMNS[kind].filter((c) => c.required).map((c) => c.header), unknownColumns: [] };

  const index = headerIndex(kind);
  const colKey = new Map<number, string>();
  const unknownColumns: string[] = [];
  ws.getRow(1).eachCell((cell, col) => {
    const raw = String(cellValue(cell.value) ?? "");
    const key = index.get(normalizeHeader(raw));
    if (key) colKey.set(col, key);
    else if (raw) unknownColumns.push(raw);
  });
  const present = new Set(colKey.values());
  const missingColumns = COLUMNS[kind].filter((c) => c.required && !present.has(c.key)).map((c) => c.header);

  const rows: RawRow[] = [];
  ws.eachRow((r, rowNumber) => {
    if (rowNumber === 1) return;
    const values: Record<string, Cell> = {};
    let any = false;
    for (const [col, key] of colKey) {
      const v = cellValue(r.getCell(col).value);
      values[key] = v;
      if (v != null) any = true;
    }
    if (any) rows.push({ row: rowNumber, values });
  });
  return { rows, missingColumns, unknownColumns };
}
