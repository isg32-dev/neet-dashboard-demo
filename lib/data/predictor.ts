import "server-only";

import { mockDb } from "@/lib/mock/store";
import { byChanceThenClosing, chanceFor, type Chance } from "@/lib/predictor/chance";
import { predictRank, rankForScore } from "@/lib/predictor/rank";
import { buildSummaries, type SummaryRow } from "@/lib/predictor/summary";
import { live } from "./runtime";
import type { CollegeInputs, Course, CollegeType, MarksRankYear, PredictorSettings } from "./types";

export async function getPredictorSettings(): Promise<PredictorSettings> {
  await live();
  return structuredClone(mockDb().predictorSettings);
}

export async function getMarksRank(): Promise<MarksRankYear[]> {
  await live();
  return structuredClone(mockDb().marksRank).sort((a, b) => b.year - a.year);
}

export type RankResult = {
  expected: number;
  low: number;
  high: number;
  percentile: number | null;
  category: { low: number; high: number } | null;
  byYear: { year: number; rank: number | null }[];
};

const CAT_SHARE: Record<string, number> = { EWS: 0.1, "OBC-NCL": 0.4, SC: 0.13, ST: 0.06 };

/** Rank predictor (04 §6.1) on the published marks-vs-rank tables. */
export async function runRankPrediction(score: number, category: string | null, pwd: boolean): Promise<RankResult | null> {
  await live();
  const db = mockDb();
  const s = db.predictorSettings;
  const tables = db.marksRank.filter((t) => t.useInPredictor && s.rankYears.includes(t.year));
  const r = predictRank(score, tables, s);
  if (!r) return null;
  const share = category ? (CAT_SHARE[category] ?? null) : null;
  const pwdShare = pwd ? 0.03 : 1;
  return {
    expected: r.expected,
    low: r.low,
    high: r.high,
    percentile: r.percentile,
    category: share ? { low: Math.max(1, Math.round(r.low * share * pwdShare)), high: Math.round(r.high * share * pwdShare) } : null,
    byYear: db.marksRank.map((t) => ({ year: t.year, rank: rankForScore(t.points, score) })).sort((a, b) => b.year - a.year),
  };
}

/** `weights` overrides the saved year weights (A11 test panel); such results aren't cached. */
function summaries(counselling: string, course: Course, weights?: Record<string, number>): SummaryRow[] {
  const db = mockDb();
  const key = `${counselling}|${course}`;
  const cached = weights ? undefined : db.summaryCache.get(key);
  if (cached) return cached;
  const c = db.counsellings.find((x) => x.code === counselling);
  const rounds = new Map(c?.rounds.map((r) => [r.code, r]) ?? []);
  const rows = buildSummaries(
    db.cutoffs
      .filter((x) => x.counselling === counselling && x.course === course)
      .map((x) => ({
        collegeId: x.collegeId,
        seatTypeId: x.seatType,
        categoryId: x.category,
        pwd: x.pwd,
        year: x.year,
        roundCode: x.round,
        roundOrder: rounds.get(x.round)?.order ?? 9,
        isStray: rounds.get(x.round)?.isStray ?? false,
        closingRank: x.closing,
      })),
    weights ?? db.predictorSettings.yearWeights,
  );
  if (!weights) db.summaryCache.set(key, rows);
  return rows;
}

export type CollegeResultRow = {
  key: string;
  collegeId: string;
  slug: string;
  name: string;
  city: string;
  stateCode: string;
  type: CollegeType;
  seatType: string;
  seatTypeName: string;
  chance: Chance;
  reason: string;
  mainClosing: number;
  mainRoundCode: string;
  byYear: Record<string, number | null>;
  rounds: { code: string; byYear: Record<string, number> }[];
  fee: number | null;
  seats: number | null;
};

export type CollegePrediction = {
  inputs: CollegeInputs;
  counts: Record<Chance, number>;
  rows: CollegeResultRow[];
  /** Rows not sent because of the plan's limit, per group. */
  hidden: Record<Chance, number>;
  hasData: boolean;
};

/**
 * College predictor (04 §6.2). `limitPerGroup` (Free = 5) is applied here, on the server, so hidden
 * rows never reach the browser.
 */
export async function runCollegePrediction(inputs: CollegeInputs, limitPerGroup: number | null = null, override?: PredictorSettings): Promise<CollegePrediction> {
  await live();
  const db = mockDb();
  const c = db.counsellings.find((x) => x.code === inputs.counselling);
  const rows = summaries(inputs.counselling, inputs.course, override?.yearWeights);
  const settings = override ?? db.predictorSettings;
  const seatTypeName = new Map(c?.seatTypes.map((s) => [s.code, s.name]) ?? []);
  const domicileOnly = new Set(c?.seatTypes.filter((s) => s.requiresDomicile).map((s) => s.code) ?? []);
  const isStateCounselling = c?.kind === "state";
  const cats = new Set([inputs.category, "GN"]);

  // Best (largest closing) eligible summary per college × seat type.
  const best = new Map<string, SummaryRow>();
  for (const r of rows) {
    if (!cats.has(r.categoryId)) continue;
    if (r.pwd && !inputs.pwd) continue;
    if (isStateCounselling && domicileOnly.has(r.seatTypeId) && inputs.domicile !== c?.stateCode) continue;
    const k = `${r.collegeId}|${r.seatTypeId}`;
    const prev = best.get(k);
    if (!prev || r.mainClosing > prev.mainClosing) best.set(k, r);
  }

  const colleges = new Map(db.colleges.filter((x) => x.published).map((x) => [x.id, x]));
  const seatCount = (collegeId: string, seatType: string) =>
    db.seats
      .filter((s) => s.counselling === inputs.counselling && s.course === inputs.course && s.collegeId === collegeId && s.seatType === seatType && s.year === 2026)
      .reduce((a, s) => a + s.seats, 0);

  const all: CollegeResultRow[] = [];
  for (const [k, r] of best) {
    const col = colleges.get(r.collegeId);
    if (!col) continue;
    const { chance, reason } = chanceFor({ rank: inputs.rank, mainClosing: r.mainClosing, mainRoundCode: r.mainRoundCode, strayClosing: r.strayClosing }, settings);
    const main = r.detail.rounds.find((x) => x.code === r.mainRoundCode);
    const quota = r.seatTypeId === "NRI" ? "NRI" : col.type === "private" ? "Management" : col.type === "deemed" ? "Deemed" : "Govt";
    all.push({
      key: k,
      collegeId: col.id,
      slug: col.slug,
      name: col.name,
      city: col.city,
      stateCode: col.stateCode,
      type: col.type,
      seatType: r.seatTypeId,
      seatTypeName: seatTypeName.get(r.seatTypeId) ?? r.seatTypeId,
      chance,
      reason,
      mainClosing: r.mainClosing,
      mainRoundCode: r.mainRoundCode,
      byYear: Object.fromEntries(["2026", "2025", "2024"].map((y) => [y, main?.byYear[y] ?? null])),
      rounds: r.detail.rounds.map((x) => ({ code: x.code, byYear: x.byYear })),
      fee: (col.fees.find((f) => f.quota === quota) ?? col.fees[0])?.tuition ?? null,
      seats: seatCount(col.id, r.seatTypeId) || null,
    });
  }
  all.sort(byChanceThenClosing);
  const counts: Record<Chance, number> = { good: 0, may: 0, tough: 0 };
  for (const r of all) counts[r.chance]++;
  const shown = limitPerGroup == null ? all : (["good", "may", "tough"] as Chance[]).flatMap((g) => all.filter((r) => r.chance === g).slice(0, limitPerGroup));
  const hidden: Record<Chance, number> = { good: 0, may: 0, tough: 0 };
  for (const g of ["good", "may", "tough"] as Chance[]) hidden[g] = counts[g] - shown.filter((r) => r.chance === g).length;
  return { inputs, counts, rows: shown, hidden, hasData: rows.length > 0 };
}

/** Count-only version for the public P3 wall: never returns college names. */
export async function countCollegeMatches(inputs: CollegeInputs): Promise<Record<Chance, number>> {
  return (await runCollegePrediction(inputs, 0)).counts;
}

export function clearSummaryCache() {
  mockDb().summaryCache.clear();
}
