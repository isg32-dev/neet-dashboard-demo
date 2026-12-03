/**
 * Column layout of each import template (design/03 A7–A9). Headers are matched case-insensitively and
 * ignoring spaces/underscores, so "College Code", "college_code" and "COLLEGECODE" are the same column.
 * Counselling, year, round and course for the whole file come from the upload form, not the file.
 */
export type ImportKind = "cutoff" | "seat_matrix" | "marks_rank";

export type Column = { key: string; header: string; required: boolean; example: string | number; note?: string };

export const COLUMNS: Record<ImportKind, Column[]> = {
  cutoff: [
    { key: "college_code", header: "College code", required: true, example: "TEST01", note: "Code used by this counselling" },
    { key: "college_name", header: "College name", required: false, example: "Example Medical College", note: "Helps match unknown codes" },
    { key: "course", header: "Course", required: false, example: "MBBS", note: "MBBS or BDS. If filled, must match the upload" },
    { key: "seat_type", header: "Seat type", required: true, example: "AIQ", note: "A seat type code set up for this counselling" },
    { key: "category", header: "Category", required: true, example: "GN", note: "A category code set up for this counselling" },
    { key: "pwd", header: "PwD", required: true, example: "N", note: "Y or N" },
    { key: "opening_rank", header: "Opening rank", required: false, example: 1200 },
    { key: "closing_rank", header: "Closing rank", required: true, example: 5400 },
  ],
  seat_matrix: [
    { key: "college_code", header: "College code", required: true, example: "TEST01" },
    { key: "college_name", header: "College name", required: false, example: "Example Medical College" },
    { key: "course", header: "Course", required: false, example: "MBBS" },
    { key: "seat_type", header: "Seat type", required: true, example: "AIQ" },
    { key: "category", header: "Category", required: true, example: "GN" },
    { key: "pwd", header: "PwD", required: true, example: "N" },
    { key: "seats", header: "Seats", required: true, example: 15 },
  ],
  marks_rank: [
    { key: "score", header: "Score", required: true, example: 600, note: "NEET score out of 720" },
    { key: "rank", header: "All India rank", required: true, example: 15000 },
  ],
};

export const normalizeHeader = (h: string) => h.toLowerCase().replace(/[\s_\-.]+/g, "");

/** Map from normalised header → column key, including a few common spellings from official PDFs. */
export function headerIndex(kind: ImportKind): Map<string, string> {
  const m = new Map<string, string>();
  for (const c of COLUMNS[kind]) {
    m.set(normalizeHeader(c.key), c.key);
    m.set(normalizeHeader(c.header), c.key);
  }
  const extra: Record<string, string> = {
    institutecode: "college_code",
    collegeid: "college_code",
    institute: "college_name",
    institutename: "college_name",
    quota: "seat_type",
    allottedquota: "seat_type",
    allottedcategory: "category",
    ph: "pwd",
    air: "rank",
    rank: "rank",
    marks: "score",
  };
  for (const [k, v] of Object.entries(extra)) if (COLUMNS[kind].some((c) => c.key === v)) m.set(k, v);
  return m;
}
