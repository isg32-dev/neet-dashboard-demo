// MOCK — see MOCKDATA.md
/**
 * Fictional colleges and generated cutoffs, seat matrix and marks-vs-rank tables. Every college name,
 * code (MOCK…), rank and fee here is invented. Real data only ever comes from admin imports of official
 * PDFs. Counsellings, rounds, seat types and categories are the real reference data (lib/reference.ts).
 */
import { BASE_CATEGORIES, COUNSELLINGS, ROUNDS } from "@/lib/reference";
import type { College, CollegeType, Counselling, Course, Cutoff, MarksRankYear, SeatRow } from "@/lib/data/types";
import { MOCK_NOW } from "./clock";
import { rng } from "./random";

export const YEARS = [2024, 2025, 2026] as const;

export function seedCounsellings(): Counselling[] {
  return COUNSELLINGS.map((c) => ({
    code: c.code,
    name: c.name,
    short: c.short,
    kind: c.kind,
    stateCode: c.state,
    officialUrl: c.officialUrl,
    active: true,
    courses: ["MBBS", "BDS"],
    note: c.note,
    rounds: ROUNDS.map(([code, name, isStray], i) => ({ code, name, isStray, order: i + 1 })),
    seatTypes: c.seatTypes.map(([code, name, requiresDomicile]) => ({ code, name, requiresDomicile })),
    categories: BASE_CATEGORIES.map(([code, name]) => ({ code, name })),
  }));
}

const PREFIX = [
  "Northfield", "Riverside", "Lakeview", "Sunrise", "Greenvale", "Hillcrest", "Silverline", "Maplewood", "Crescent", "Harbourside",
  "Westbrook", "Eastgate", "Kingsway", "Fairmont", "Brookside", "Oakridge", "Summit", "Meadowbank", "Starlight", "Bluewater",
  "Pinecrest", "Goldfield", "Willowdale", "Redwood", "Clearwater", "Ashford", "Stonebridge", "Highland", "Coral Bay", "Emberly",
  "Orchid Valley", "Lotusvale", "Sandalwood", "Banyan Grove", "Peacock Hill", "Saffron Park", "Indigo Fields", "Monsoon Bay", "Horizon", "Cedar Point",
];

// [type, state, city, quality 0..1 (higher = more competitive), BDS too?]
const PLAN: [CollegeType, string, string, number, boolean][] = [
  ["govt", "UP", "Lucknow", 0.86, true], ["govt", "UP", "Kanpur", 0.72, false], ["govt", "UP", "Agra", 0.65, true], ["govt", "UP", "Gorakhpur", 0.5, false],
  ["private", "UP", "Meerut", 0.3, true], ["private", "UP", "Varanasi", 0.22, false], ["private", "UP", "Bareilly", 0.15, true],
  ["govt", "MH", "Mumbai", 0.9, true], ["govt", "MH", "Pune", 0.82, true], ["govt", "MH", "Nagpur", 0.7, false], ["govt", "MH", "Aurangabad", 0.55, true],
  ["private", "MH", "Nashik", 0.28, true], ["private", "MH", "Kolhapur", 0.2, false], ["private", "MH", "Solapur", 0.14, true],
  ["govt", "KA", "Bengaluru", 0.88, true], ["govt", "KA", "Mysuru", 0.7, true], ["govt", "KA", "Hubballi", 0.58, false],
  ["private", "KA", "Mangaluru", 0.33, true], ["private", "KA", "Belagavi", 0.24, true], ["private", "KA", "Davangere", 0.18, false],
  ["govt", "RJ", "Jaipur", 0.85, true], ["govt", "RJ", "Jodhpur", 0.68, false], ["govt", "RJ", "Udaipur", 0.62, true], ["govt", "RJ", "Kota", 0.52, false],
  ["private", "RJ", "Ajmer", 0.25, true], ["private", "RJ", "Bikaner", 0.16, false],
  ["govt", "TN", "Chennai", 0.89, true], ["govt", "TN", "Madurai", 0.74, true], ["govt", "TN", "Coimbatore", 0.69, false], ["govt", "TN", "Salem", 0.56, true],
  ["private", "TN", "Tiruchirappalli", 0.3, true], ["private", "TN", "Vellore", 0.27, false],
  ["deemed", "KA", "Manipal", 0.45, true], ["deemed", "MH", "Pune", 0.4, true], ["deemed", "TN", "Chennai", 0.38, true], ["deemed", "UP", "Moradabad", 0.25, true],
  ["central", "UP", "Varanasi", 0.9, true], ["central", "UP", "Aligarh", 0.82, true],
  ["aiims", "RJ", "Demonagar", 0.97, false], ["aiims", "UP", "Testpur", 0.95, false], ["aiims", "MH", "Sampleganj", 0.93, false],
  ["jipmer", "TN", "Mockpuram", 0.96, false],
  ["esic", "KA", "Bengaluru", 0.62, false], ["esic", "MH", "Mumbai", 0.6, false],
];

const NAME: Record<CollegeType, (p: string, city: string) => string> = {
  govt: (p) => `${p} Government Medical College`,
  private: (p) => `${p} Institute of Medical Sciences`,
  deemed: (p) => `${p} University of Health Sciences`,
  central: (p) => `${p} Central University Medical College`,
  aiims: (_p, c) => `AIIMS ${c} (demo)`,
  jipmer: (_p, c) => `JIPMER ${c} (demo)`,
  esic: (p, c) => `ESIC ${p} Medical College, ${c}`,
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function seedColleges(): College[] {
  const r = rng(11);
  return PLAN.map(([type, state, city, q, bds], i) => {
    const prefix = PREFIX[i % PREFIX.length]!;
    const name = NAME[type](prefix, city);
    const isState = type === "govt" || type === "private";
    const mbbs = type === "aiims" ? 125 : type === "private" ? r.pick([150, 200, 250]) : r.pick([100, 150, 200, 250]);
    const tuition =
      type === "govt" || type === "aiims" || type === "jipmer" || type === "central"
        ? r.int(1, 12) * 5000
        : type === "esic"
          ? 100000
          : type === "deemed"
            ? r.int(18, 28) * 100000
            : r.int(9, 16) * 100000;
    const codes: Record<string, string> = {};
    const n = String(i + 1).padStart(3, "0");
    if (type !== "private") codes.MCC_AIQ = `MOCK${n}`;
    if (isState) codes[state] = `${state}-MOCK${n}`;
    return {
      id: `col-${n}`,
      slug: slugify(`${name}-${city}`.replace(" (demo)", "")),
      name,
      shortName: prefix.split(" ").map((w) => w[0]).join("") + (type === "govt" ? "GMC" : "MC"),
      codes,
      type,
      stateCode: state,
      city,
      address: `${r.int(1, 120)} College Road, ${city}`,
      established: r.int(1950, 2019),
      university: type === "deemed" ? `${prefix} University (Deemed)` : `${prefix} University of Health Sciences`,
      nirf: q > 0.8 ? r.int(5, 60) : null,
      beds: r.int(6, 22) * 100,
      hostel: r.chance(0.85),
      website: `https://example.com/${slugify(prefix)}`,
      phone: `+91 00000 ${String(10000 + i).slice(-5)}`,
      email: `info@${slugify(prefix)}.example`,
      courses: bds ? ["MBBS", "BDS"] : ["MBBS"],
      seats: { MBBS: mbbs, BDS: bds ? r.pick([50, 100]) : 0 },
      fees:
        type === "private" || type === "deemed"
          ? [
              { quota: type === "deemed" ? "Deemed" : "Management", tuition, hostel: r.int(10, 25) * 10000, other: r.int(2, 6) * 10000 },
              { quota: "NRI", tuition: tuition * 2 + 500000, hostel: r.int(15, 30) * 10000, other: r.int(2, 6) * 10000 },
            ]
          : [{ quota: "Govt", tuition, hostel: r.int(1, 8) * 5000, other: r.int(1, 4) * 5000 }],
      feesYear: 2026,
      bond: type === "govt" && r.chance(0.6) ? { amount: r.pick([10, 25, 50]) * 100000, years: r.pick([1, 2]) } : null,
      stipend: type === "govt" || type === "aiims" ? r.int(20, 35) * 1000 : null,
      about: `${name} is a fictional ${type === "govt" ? "government" : type} medical college in ${city}, created as demo data. In the real app this text is written by an admin.`,
      published: true,
      updatedAt: new Date(MOCK_NOW.getTime() - r.int(2, 60) * 86400000),
      _q: q,
    } as College & { _q: number };
  });
}

const CAT_MULT: Record<string, number> = { GN: 1, EWS: 1.12, "OBC-NCL": 1.2, SC: 4.6, ST: 7.2 };
const ROUND_MULT: Record<string, number> = { R1: 1, R2: 1.1, R3: 1.19, STRAY: 1.5 };
const YEAR_MULT: Record<number, number> = { 2024: 0.88, 2025: 0.94, 2026: 1 };
const MAX_RANK = 1_250_000;

/** Base closing rank (MBBS, GN, R1, 2026) from the college's quality, per seat type. */
function baseRank(type: CollegeType, q: number, seatType: string) {
  const fromQ = (best: number, worst: number) => Math.round(best * Math.pow(worst / best, 1 - q));
  if (seatType === "NRI") return fromQ(200000, 900000);
  switch (type) {
    case "aiims": return fromQ(80, 4000);
    case "jipmer": return fromQ(300, 5000);
    case "central": return fromQ(800, 9000);
    case "esic": return fromQ(9000, 45000);
    case "deemed": return fromQ(40000, 450000);
    case "private": return fromQ(90000, 500000);
    default: return seatType === "GOVT" ? fromQ(3000, 220000) : fromQ(1500, 150000);
  }
}

function seatTypesFor(c: College): [string, string][] {
  const out: [string, string][] = [];
  const aiq: Partial<Record<CollegeType, string>> = { govt: "AIQ", deemed: "DEEMED", central: "CU", aiims: "AIIMS", jipmer: "JIPMER", esic: "ESIC" };
  if (aiq[c.type]) out.push(["MCC_AIQ", aiq[c.type]!]);
  if (c.type === "deemed") out.push(["MCC_AIQ", "NRI"]);
  if (c.type === "govt") out.push([c.stateCode, "GOVT"]);
  if (c.type === "private") out.push([c.stateCode, "PVT"], [c.stateCode, "NRI"]);
  return out;
}

export function seedCutoffsAndSeats(colleges: College[]): { cutoffs: Cutoff[]; seats: SeatRow[] } {
  const r = rng(29);
  const cutoffs: Cutoff[] = [];
  const seats: SeatRow[] = [];
  let id = 0;
  for (const c of colleges) {
    const q = (c as College & { _q: number })._q;
    for (const [counselling, seatType] of seatTypesFor(c)) {
      const base = baseRank(c.type, q, seatType);
      for (const course of c.courses as Course[]) {
        const courseMult = course === "BDS" ? r.between(4, 7) : 1;
        const cats = seatType === "NRI" ? ["GN"] : BASE_CATEGORIES.map(([k]) => k as string);
        for (const year of YEARS) {
          const batchId = `seed-${counselling}-${year}`;
          const yearJitter = YEAR_MULT[year]! * r.between(0.95, 1.05);
          for (const cat of cats) {
            for (const pwd of seatType === "NRI" || seatType === "PVT" ? [false] : [false, true]) {
              for (const [round] of ROUNDS) {
                if (round === "R3" && r.chance(0.08)) continue; // some colleges fill before R3
                const closing = Math.min(
                  MAX_RANK,
                  Math.round(base * courseMult * yearJitter * CAT_MULT[cat]! * (pwd ? 9 : 1) * ROUND_MULT[round]! * r.between(0.96, 1.04)),
                );
                const opening = Math.max(1, Math.round(closing * r.between(cat === "GN" ? 0.15 : 0.35, 0.7)));
                cutoffs.push({ id: `cut-${++id}`, counselling, year, round, course, collegeId: c.id, seatType, category: cat, pwd, opening, closing, batchId });
              }
            }
          }
        }
        // Seat matrix for the latest year
        const total = Math.round(c.seats[course] * (seatType === "AIQ" ? 0.15 : seatType === "GOVT" ? 0.85 : seatType === "NRI" ? 0.15 : seatType === "PVT" ? 0.85 : 1));
        const share: Record<string, number> = seatType === "NRI" ? { GN: 1 } : { GN: 0.405, EWS: 0.1, "OBC-NCL": 0.27, SC: 0.15, ST: 0.075 };
        for (const [cat, s] of Object.entries(share)) {
          const n = Math.round(total * s);
          const pwdSeats = seatType === "NRI" || seatType === "PVT" ? 0 : Math.round(n * 0.05);
          seats.push({ id: `seat-${seats.length + 1}`, counselling, year: 2026, course, collegeId: c.id, seatType, category: cat, pwd: false, seats: n - pwdSeats, batchId: `seed-${counselling}-2026` });
          if (pwdSeats) seats.push({ id: `seat-${seats.length + 1}`, counselling, year: 2026, course, collegeId: c.id, seatType, category: cat, pwd: true, seats: pwdSeats, batchId: `seed-${counselling}-2026` });
        }
      }
    }
  }
  return { cutoffs, seats };
}

// Invented score → rank curve (anchor points), scaled per year.
const ANCHORS: [number, number][] = [
  [720, 1], [700, 300], [680, 1400], [660, 3800], [650, 5600], [640, 7900], [620, 14000], [600, 22000], [580, 32000],
  [560, 44000], [540, 58000], [520, 74000], [500, 92000], [475, 118000], [450, 148000], [425, 182000], [400, 220000],
  [350, 310000], [300, 420000], [250, 560000], [200, 740000], [150, 960000], [137, 1020000],
];

export function seedMarksRank(): MarksRankYear[] {
  const scale: Record<number, number> = { 2024: 1.12, 2025: 0.97, 2026: 1 };
  const totals: Record<number, number> = { 2024: 2_300_000, 2025: 2_200_000, 2026: 2_250_000 };
  return YEARS.map((year) => {
    const points: { score: number; rank: number }[] = [];
    for (let s = 720; s >= 140; s -= 5) {
      const i = ANCHORS.findIndex(([sc]) => sc <= s);
      const [s1, r1] = ANCHORS[Math.max(0, i - 1)]!;
      const [s2, r2] = ANCHORS[i]!;
      const t = s1 === s2 ? 0 : (s1 - s) / (s1 - s2);
      const rank = Math.exp(Math.log(r1) + t * (Math.log(r2) - Math.log(r1)));
      points.push({ score: s, rank: Math.max(1, Math.round(rank * (s >= 715 ? 1 : scale[year]!))) });
    }
    return {
      year,
      totalCandidates: totals[year]!,
      useInPredictor: true,
      qualifying: [
        { category: "GN / EWS", percentile: 50, score: "[demo] 720–162" },
        { category: "OBC / SC / ST", percentile: 40, score: "[demo] 161–127" },
        { category: "GN-PwD", percentile: 45, score: "[demo] 161–144" },
      ],
      points,
    };
  });
}
