import "server-only";

import { STATES } from "@/lib/reference";
import { mockDb } from "@/lib/mock/store";
import { live } from "./runtime";
import type { College, CollegeType, Counselling, Course, Cutoff, State } from "./types";

export const stateName = (code: string | null | undefined) => STATES.find(([c]) => c === code)?.[1] ?? code ?? "";

export async function getStates(): Promise<State[]> {
  return STATES.map(([code, name]) => ({ code, name }));
}

export async function getCounsellings(includeInactive = false): Promise<Counselling[]> {
  await live();
  return structuredClone(mockDb().counsellings.filter((c) => includeInactive || c.active));
}

export async function getCounselling(code: string): Promise<Counselling | null> {
  await live();
  return structuredClone(mockDb().counsellings.find((c) => c.code === code) ?? null);
}

export type CollegeFilters = { q?: string; state?: string; type?: CollegeType | ""; course?: Course | ""; maxFee?: number; sort?: "name" | "fee" | "seats"; includeUnpublished?: boolean };

export async function listColleges(f: CollegeFilters = {}): Promise<College[]> {
  await live();
  const q = f.q?.trim().toLowerCase();
  const rows = mockDb().colleges.filter(
    (c) =>
      (f.includeUnpublished || c.published) &&
      (!q || [c.name, c.city, c.shortName ?? "", stateName(c.stateCode), ...Object.values(c.codes)].some((s) => s.toLowerCase().includes(q))) &&
      (!f.state || c.stateCode === f.state) &&
      (!f.type || c.type === f.type) &&
      (!f.course || c.courses.includes(f.course)) &&
      (!f.maxFee || (c.fees[0]?.tuition ?? 0) <= f.maxFee),
  );
  const fee = (c: College) => c.fees[0]?.tuition ?? 0;
  rows.sort((a, b) => (f.sort === "fee" ? fee(a) - fee(b) : f.sort === "seats" ? b.seats.MBBS - a.seats.MBBS : a.name.localeCompare(b.name)));
  return structuredClone(rows);
}

export async function getCollegeBySlug(slug: string): Promise<College | null> {
  await live();
  return structuredClone(mockDb().colleges.find((c) => c.slug === slug && c.published) ?? null);
}

export async function getCollegeById(id: string): Promise<College | null> {
  await live();
  return structuredClone(mockDb().colleges.find((c) => c.id === id) ?? null);
}

export async function getCollegesByIds(ids: string[]): Promise<College[]> {
  await live();
  const map = new Map(mockDb().colleges.map((c) => [c.id, c]));
  return structuredClone(ids.map((id) => map.get(id)).filter((c): c is College => !!c));
}

export async function hasCutoffs(collegeId: string) {
  await live();
  return mockDb().cutoffs.some((c) => c.collegeId === collegeId);
}

/** Cutoff rows for one college (college page Cutoffs tab, admin data panel). */
export async function getCollegeCutoffs(collegeId: string, f: { counselling?: string; category?: string; pwd?: boolean; course?: Course } = {}): Promise<Cutoff[]> {
  await live();
  return structuredClone(
    mockDb().cutoffs.filter(
      (c) =>
        c.collegeId === collegeId &&
        (!f.counselling || c.counselling === f.counselling) &&
        (!f.category || c.category === f.category) &&
        (f.pwd == null || c.pwd === f.pwd) &&
        (!f.course || c.course === f.course),
    ),
  );
}

export async function getCollegeSeats(collegeId: string) {
  await live();
  return structuredClone(mockDb().seats.filter((s) => s.collegeId === collegeId));
}

export type SeatTotals = { colleges: number; total: number; govt: number; private: number; deemedCentral: number };
export type StateSeatRow = { state: string; name: string; colleges: number; total: number; govt: number; private: number; aiq: number };

/** S4 totals strip and state table, from the college master + seat matrix. */
export async function getSeatTotals(course: Course): Promise<{ totals: SeatTotals; byState: StateSeatRow[] }> {
  await live();
  const db = mockDb();
  const cs = db.colleges.filter((c) => c.published && c.courses.includes(course));
  const isGovt = (t: CollegeType) => ["govt", "aiims", "jipmer", "esic"].includes(t);
  const totals: SeatTotals = { colleges: cs.length, total: 0, govt: 0, private: 0, deemedCentral: 0 };
  const byState = new Map<string, StateSeatRow>();
  for (const c of cs) {
    const n = c.seats[course];
    totals.total += n;
    if (isGovt(c.type)) totals.govt += n;
    else if (c.type === "private") totals.private += n;
    else totals.deemedCentral += n;
    const row = byState.get(c.stateCode) ?? { state: c.stateCode, name: stateName(c.stateCode), colleges: 0, total: 0, govt: 0, private: 0, aiq: 0 };
    row.colleges++;
    row.total += n;
    if (isGovt(c.type)) row.govt += n;
    if (c.type === "private") row.private += n;
    row.aiq += db.seats.filter((s) => s.collegeId === c.id && s.counselling === "MCC_AIQ" && s.course === course).reduce((a, s) => a + s.seats, 0);
    byState.set(c.stateCode, row);
  }
  return { totals, byState: [...byState.values()].sort((a, b) => b.total - a.total) };
}

export type ExplorerFilters = { counselling: string; round: string; seatType: string; category: string; pwd: boolean; course: Course; year: number; state?: string; maxRank?: number };
export type ExplorerRow = { collegeId: string; slug: string; name: string; state: string; type: CollegeType; closing: number; prev: (number | null)[]; seats: number | null };

/** S4 cutoff explorer. */
export async function exploreCutoffs(f: ExplorerFilters): Promise<ExplorerRow[]> {
  await live();
  const db = mockDb();
  const match = (c: Cutoff, year: number) =>
    c.counselling === f.counselling && c.round === f.round && c.seatType === f.seatType && c.category === f.category && c.pwd === f.pwd && c.course === f.course && c.year === year;
  const cols = new Map(db.colleges.map((c) => [c.id, c]));
  const rows: ExplorerRow[] = [];
  for (const cut of db.cutoffs.filter((c) => match(c, f.year))) {
    const col = cols.get(cut.collegeId);
    if (!col || !col.published || (f.state && col.stateCode !== f.state)) continue;
    if (f.maxRank && f.maxRank > cut.closing * 1.15) continue;
    const prev = [f.year - 1, f.year - 2].map((y) => db.cutoffs.find((c) => c.collegeId === col.id && match(c, y))?.closing ?? null);
    const seats = db.seats.filter((s) => s.collegeId === col.id && s.counselling === f.counselling && s.seatType === f.seatType && s.category === f.category && s.pwd === f.pwd && s.course === f.course).reduce((a, s) => a + s.seats, 0);
    rows.push({ collegeId: col.id, slug: col.slug, name: col.name, state: col.stateCode, type: col.type, closing: cut.closing, prev, seats: seats || null });
  }
  return rows.sort((a, b) => a.closing - b.closing);
}

/** Type-ahead search over colleges, ebooks, videos and announcements (student top bar). */
export async function searchAll(q: string) {
  await live();
  const db = mockDb();
  const s = q.trim().toLowerCase();
  if (s.length < 2) return { colleges: [], ebooks: [], videos: [], announcements: [] };
  const hit = (...xs: string[]) => xs.some((x) => x.toLowerCase().includes(s));
  return {
    colleges: db.colleges.filter((c) => c.published && hit(c.name, c.city, stateName(c.stateCode))).slice(0, 5).map((c) => ({ href: `/app/colleges/${c.slug}`, title: c.name, sub: `${c.city}, ${stateName(c.stateCode)}` })),
    ebooks: db.ebooks.filter((e) => e.status === "published" && hit(e.title, e.topic)).slice(0, 3).map((e) => ({ href: `/app/ebooks/${e.slug}`, title: e.title, sub: e.topic })),
    videos: db.videos.filter((v) => hit(v.title, v.topic)).slice(0, 3).map((v) => ({ href: `/app/videos/${v.id}`, title: v.title, sub: v.channel })),
    announcements: db.announcements.filter((a) => a.status === "published" && hit(a.title, a.summary)).slice(0, 3).map((a) => ({ href: `/app/announcements?id=${a.id}`, title: a.title, sub: "Announcement" })),
  };
}

/** Years that have cutoff data, oldest first. */
export async function getCutoffYears(): Promise<number[]> {
  await live();
  return [...new Set(mockDb().cutoffs.map((c) => c.year))].sort();
}
