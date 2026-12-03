/**
 * Import preview rules (design/03 A10, ImportPreview wireframe). Pure: the caller passes the parsed
 * sheet plus reference data for the chosen counselling, and stores the result as ImportBatch.report.
 *
 * Every row lands in exactly one bucket, so the counts add up to the total:
 *   errors    must be fixed before publishing (missing college code, rank not a number, unknown
 *             category or seat type, bad PwD value, course not matching the upload)
 *   unmatched college code not known for this counselling: admin matches or creates the college
 *   warnings  can still be published (closing < opening, >50% change from last year, duplicate row)
 *   valid     no problems
 * Publishable rows = valid + warnings (and unmatched ones once matched).
 */
import type { Cell, RawRow } from "./excel";

export type Course = "MBBS" | "BDS";

export type Issue = { column?: string; message: string };

export type RefData = {
  /** College code as used by this counselling (any case) → our College id. */
  collegeCodes: Map<string, string>;
  /** Seat type codes set up for this counselling (A6). */
  seatTypes: string[];
  /** Category codes set up for this counselling (A6). */
  categories: string[];
};

export type CutoffRow = {
  row: number;
  collegeCode: string;
  collegeName: string | null;
  collegeId: string | null;
  seatType: string;
  category: string;
  pwd: boolean;
  openingRank: number | null;
  closingRank: number;
};

export type SeatRow = Omit<CutoffRow, "openingRank" | "closingRank"> & { seats: number };

export type Unmatched = { code: string; name: string | null; rows: number[] };

export type Preview<T> = {
  total: number;
  errors: { row: number; values: Record<string, Cell>; issues: Issue[] }[];
  unmatched: Unmatched[];
  /** Rows waiting on a college match, kept so they can be re-checked once matched. */
  unmatchedRows: T[];
  warnings: { data: T; issues: Issue[] }[];
  valid: T[];
};

export const publishableCount = (p: Preview<unknown>) => p.valid.length + p.warnings.length;

// Common ways official PDFs spell a category, mapped to the code we suggest instead.
const CATEGORY_HINTS: Record<string, string> = {
  OBC: "OBC-NCL",
  OBCNCL: "OBC-NCL",
  BC: "OBC-NCL",
  UR: "GN",
  GEN: "GN",
  GENERAL: "GN",
  OPEN: "GN",
  OP: "GN",
};

const text = (v: Cell | undefined) => (v == null ? "" : String(v).trim());

/** Positive whole number. Accepts Indian/Western grouping ("1,05,000"); rejects "12,4OO". */
export function parseRank(v: Cell | undefined): number | null | "invalid" {
  if (v == null || text(v) === "") return null;
  if (typeof v === "number") return Number.isInteger(v) && v > 0 ? v : "invalid";
  const s = text(v).replace(/,/g, "");
  if (!/^\d+$/.test(s)) return "invalid";
  const n = Number(s);
  return n > 0 ? n : "invalid";
}

export function parsePwd(v: Cell | undefined): boolean | "invalid" {
  const s = text(v).toUpperCase();
  if (["Y", "YES", "TRUE", "1", "PWD"].includes(s)) return true;
  if (["N", "NO", "FALSE", "0", ""].includes(s)) return s === "" ? "invalid" : false;
  return "invalid";
}

type KeyFields = Pick<CutoffRow, "row" | "collegeCode" | "collegeName" | "collegeId" | "seatType" | "category" | "pwd">;

/** Checks shared by cutoff and seat-matrix rows. Returns the parsed key fields or the issues found. */
function checkKeyFields(r: RawRow, ref: RefData, course: Course): { fields?: KeyFields; issues: Issue[] } {
  const issues: Issue[] = [];
  const v = r.values;
  const collegeCode = text(v.college_code);
  if (!collegeCode) issues.push({ column: "college_code", message: "Missing college code" });

  const rowCourse = text(v.course).toUpperCase();
  if (rowCourse && rowCourse !== course)
    issues.push({ column: "course", message: `Course is ${rowCourse} but this upload is for ${course}` });

  const seatType = text(v.seat_type).toUpperCase();
  const seatTypes = new Set(ref.seatTypes.map((s) => s.toUpperCase()));
  if (!seatType) issues.push({ column: "seat_type", message: "Missing seat type" });
  else if (!seatTypes.has(seatType))
    issues.push({ column: "seat_type", message: `Seat type ${seatType} is not set up for this counselling` });

  const category = text(v.category).toUpperCase();
  const categories = new Map(ref.categories.map((c) => [c.toUpperCase(), c]));
  if (!category) issues.push({ column: "category", message: "Missing category" });
  else if (!categories.has(category)) {
    const hint = CATEGORY_HINTS[category.replace(/[\s-]/g, "")];
    issues.push({
      column: "category",
      message: hint && categories.has(hint.toUpperCase()) ? `Unknown category: use ${hint}` : `Unknown category ${category}`,
    });
  }

  const pwd = parsePwd(v.pwd);
  if (pwd === "invalid") issues.push({ column: "pwd", message: "PwD must be Y or N" });

  if (issues.length) return { issues };
  return {
    issues,
    fields: {
      row: r.row,
      collegeCode,
      collegeName: text(v.college_name) || null,
      collegeId: ref.collegeCodes.get(collegeCode.toUpperCase()) ?? ref.collegeCodes.get(collegeCode) ?? null,
      seatType,
      category: categories.get(category)!,
      pwd: pwd as boolean,
    },
  };
}

const identity = (f: KeyFields) => `${f.collegeCode.toUpperCase()}|${f.seatType}|${f.category}|${f.pwd ? "Y" : "N"}`;

/** Key for last year's closing ranks, built by the caller from published cutoffs for the same scope. */
export const previousKey = (collegeId: string, seatType: string, category: string, pwd: boolean) =>
  `${collegeId}|${seatType.toUpperCase()}|${category.toUpperCase()}|${pwd ? "Y" : "N"}`;

function collectUnmatched<T extends KeyFields>(rows: T[]): Unmatched[] {
  const by = new Map<string, Unmatched>();
  for (const r of rows) {
    const key = r.collegeCode.toUpperCase();
    const u = by.get(key) ?? { code: r.collegeCode, name: r.collegeName, rows: [] };
    u.rows.push(r.row);
    by.set(key, u);
  }
  return [...by.values()];
}

export function validateCutoffs(
  rows: RawRow[],
  ref: RefData,
  scope: { course: Course; year: number },
  /** previousKey(...) → closing rank in the same round of the previous year, if published. */
  lastYear: Map<string, number> = new Map(),
): Preview<CutoffRow> {
  const out: Preview<CutoffRow> = { total: rows.length, errors: [], unmatched: [], unmatchedRows: [], warnings: [], valid: [] };
  const seen = new Map<string, number>();

  for (const r of rows) {
    const { fields, issues } = checkKeyFields(r, ref, scope.course);
    const closing = parseRank(r.values.closing_rank);
    const opening = parseRank(r.values.opening_rank);
    if (closing === null) issues.push({ column: "closing_rank", message: "Missing closing rank" });
    else if (closing === "invalid") issues.push({ column: "closing_rank", message: "Closing rank is not a number" });
    if (opening === "invalid") issues.push({ column: "opening_rank", message: "Opening rank is not a number" });

    if (issues.length || !fields) {
      out.errors.push({ row: r.row, values: r.values, issues });
      continue;
    }
    const data: CutoffRow = { ...fields, openingRank: opening as number | null, closingRank: closing as number };
    if (!data.collegeId) {
      out.unmatchedRows.push(data);
      continue;
    }

    const warnings: Issue[] = [];
    if (data.openingRank != null && data.closingRank < data.openingRank)
      warnings.push({ column: "closing_rank", message: "Closing rank is lower than opening rank" });
    const prev = lastYear.get(previousKey(data.collegeId, data.seatType, data.category, data.pwd));
    if (prev && Math.abs(data.closingRank - prev) / prev > 0.5)
      warnings.push({
        column: "closing_rank",
        message: `Closing rank changed by more than 50% from ${scope.year - 1} (was ${prev})`,
      });
    const id = identity(data);
    const first = seen.get(id);
    if (first != null) warnings.push({ message: `Duplicate of row ${first}` });
    else seen.set(id, data.row);

    if (warnings.length) out.warnings.push({ data, issues: warnings });
    else out.valid.push(data);
  }
  out.unmatched = collectUnmatched(out.unmatchedRows);
  return out;
}

export function validateSeatMatrix(rows: RawRow[], ref: RefData, scope: { course: Course }): Preview<SeatRow> {
  const out: Preview<SeatRow> = { total: rows.length, errors: [], unmatched: [], unmatchedRows: [], warnings: [], valid: [] };
  const seen = new Map<string, number>();
  for (const r of rows) {
    const { fields, issues } = checkKeyFields(r, ref, scope.course);
    const raw = r.values.seats;
    const seats = typeof raw === "number" ? raw : /^\d+$/.test(text(raw)) ? Number(text(raw)) : NaN;
    if (text(raw) === "") issues.push({ column: "seats", message: "Missing seats" });
    else if (!Number.isInteger(seats) || seats < 0) issues.push({ column: "seats", message: "Seats must be a whole number" });

    if (issues.length || !fields) {
      out.errors.push({ row: r.row, values: r.values, issues });
      continue;
    }
    const data: SeatRow = { ...fields, seats };
    if (!data.collegeId) {
      out.unmatchedRows.push(data);
      continue;
    }
    const id = identity(data);
    const first = seen.get(id);
    if (first != null) out.warnings.push({ data, issues: [{ message: `Duplicate of row ${first}` }] });
    else {
      seen.set(id, data.row);
      out.valid.push(data);
    }
  }
  out.unmatched = collectUnmatched(out.unmatchedRows);
  return out;
}

export type MarksRankRow = { row: number; score: number; rank: number };

/** NEET UG is out of 720 with negative marking, so scores run from -180 to 720. */
export function validateMarksRank(rows: RawRow[]): Preview<MarksRankRow> {
  const out: Preview<MarksRankRow> = { total: rows.length, errors: [], unmatched: [], unmatchedRows: [], warnings: [], valid: [] };
  const parsed: MarksRankRow[] = [];
  for (const r of rows) {
    const issues: Issue[] = [];
    const s = text(r.values.score);
    const score = /^-?\d+$/.test(s) ? Number(s) : NaN;
    if (!s) issues.push({ column: "score", message: "Missing score" });
    else if (!Number.isInteger(score) || score < -180 || score > 720)
      issues.push({ column: "score", message: "Score must be a whole number from -180 to 720" });
    const rank = parseRank(r.values.rank);
    if (rank === null) issues.push({ column: "rank", message: "Missing rank" });
    else if (rank === "invalid") issues.push({ column: "rank", message: "Rank is not a number" });
    if (issues.length) out.errors.push({ row: r.row, values: r.values, issues });
    else parsed.push({ row: r.row, score, rank: rank as number });
  }

  // A higher score must never have a worse (larger) rank than a lower score.
  const byScore = [...parsed].sort((a, b) => b.score - a.score || a.row - b.row);
  const seen = new Map<number, number>();
  const flagged = new Map<number, Issue[]>();
  let best: MarksRankRow | null = null;
  for (const p of byScore) {
    const issues: Issue[] = [];
    const first = seen.get(p.score);
    if (first != null) issues.push({ message: `Duplicate score (also row ${first})` });
    else seen.set(p.score, p.row);
    if (best && p.score < best.score && p.rank < best.rank)
      issues.push({ column: "rank", message: `Rank is better than score ${best.score} (row ${best.row})` });
    if (!best || p.rank > best.rank) best = p;
    if (issues.length) flagged.set(p.row, issues);
  }
  for (const p of parsed) {
    const issues = flagged.get(p.row);
    if (issues) out.warnings.push({ data: p, issues });
    else out.valid.push(p);
  }
  return out;
}
