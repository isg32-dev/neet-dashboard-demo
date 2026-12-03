/**
 * CSV for the admin "Export" button (design/04 §1, Admin data table). Pure, so it's tested without a DOM.
 * - RFC 4180 quoting: fields with a comma, quote or line break are quoted, quotes doubled.
 * - Spreadsheet formula injection: text starting with = + - @ (or tab/CR) is prefixed with ' so Excel
 *   shows it as text. Numbers are left alone, so negative values stay numeric.
 * - Starts with a UTF-8 BOM so Excel opens names in Indian scripts correctly. Lines end in CRLF.
 */
export type CsvValue = string | number | boolean | Date | null | undefined;

export function csvField(v: CsvValue): string {
  if (v == null) return "";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  let s = v instanceof Date ? v.toISOString() : v;
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(headers: string[], rows: CsvValue[][]): string {
  return "﻿" + [headers, ...rows].map((r) => r.map(csvField).join(",")).join("\r\n") + "\r\n";
}
