// MOCK — see MOCKDATA.md
/**
 * The whole mock database: one object on globalThis, so it survives hot reloads in dev. It resets when
 * the server restarts (and is per-instance on serverless hosts). Only lib/data/* may import this.
 */
import { DEFAULT_GRANTS, type Feature, type Grant, type PlanSlug } from "@/lib/access/features";
import { defaultYearWeights } from "@/lib/predictor/defaults";
import { PLANS } from "@/lib/reference";
import { DISCLAIMER } from "@/lib/site";
import type { PlanInfo, PredictorSettings } from "@/lib/data/types";
import type { SummaryRow } from "@/lib/predictor/summary";
import { seedColleges, seedCounsellings, seedCutoffsAndSeats, seedMarksRank } from "./seed-academic";
import {
  seedAnnouncements,
  seedApplications,
  seedEbooks,
  seedEmailTemplates,
  seedImports,
  seedSettings,
  seedSite,
  seedVideos,
  seedWebinars,
} from "./seed-content";
import { seedPeople } from "./seed-people";

const PLAN_BULLETS: Record<PlanSlug, string[]> = {
  free: ["Rank predictor", "College predictor: AIQ, top 5 per group", "Deadlines & announcements", "Free sample ebooks and videos"],
  predictor: ["Everything in Free", "College predictor: every counselling, full list", "Seat status & cutoff explorer", "Shortlist & compare", "Full college pages"],
  companion: ["Everything in Predictor", "All ebooks incl. NEET Almanac", "All videos & webinars", "Email alerts & reminders", "PDF downloads"],
};

function seed() {
  const colleges = seedColleges();
  const { cutoffs, seats } = seedCutoffsAndSeats(colleges);
  const people = seedPeople();
  const { videos, playlists } = seedVideos();
  const plans: PlanInfo[] = PLANS.map((p) => ({
    slug: p.slug,
    name: p.name,
    description: p.description,
    displayPrice: p.slug === "free" ? "₹0" : "[PRICE]",
    validity: p.slug === "free" ? "Always" : "Till Dec 2027 counselling ends",
    visible: true,
    bullets: PLAN_BULLETS[p.slug],
  }));
  const grants = structuredClone(DEFAULT_GRANTS) as Record<PlanSlug, Record<Feature, Grant>>;
  const predictorSettings: PredictorSettings = {
    yearWeights: defaultYearWeights(),
    goodPct: 90,
    mayPct: 115,
    rankMargin: 1500,
    rankYears: [2026, 2025, 2024],
    expectedCandidates: null,
    disclaimer: DISCLAIMER,
  };
  return {
    version: STORE_VERSION,
    counsellings: seedCounsellings(),
    colleges,
    cutoffs,
    seats,
    marksRank: seedMarksRank(),
    predictorSettings,
    plans,
    grants,
    ...people,
    announcements: seedAnnouncements(),
    announcementReads: new Set<string>(["u-rohan:ann-8", "u-rohan:ann-9", "u-diya:ann-9"]),
    applications: seedApplications(),
    reminders: new Set<string>(["u-rohan:app-2", "u-diya:app-9"]),
    ebooks: seedEbooks(),
    ebookOpens: new Map<string, string[]>([["u-rohan", ["eb-neet-almanac-2027", "eb-ka-state-quota"]]]),
    videos,
    playlists,
    watched: new Set<string>(["u-rohan:vid-1", "u-rohan:vid-3"]),
    lastPlayed: new Map<string, string>([["u-rohan", "vid-2"]]),
    webinars: seedWebinars(),
    webinarReminders: new Set<string>(),
    compare: new Map<string, string[]>([["u-rohan", ["col-015", "col-008"]]]),
    site: seedSite(),
    settings: seedSettings(),
    emailTemplates: seedEmailTemplates(),
    imports: seedImports(),
    /** Snapshots taken at publish time so rollback restores data exactly. */
    importSnapshots: new Map<string, { cutoffs?: unknown[]; seats?: unknown[]; marks?: unknown }>(),
    uploadedFiles: new Map<string, unknown>(),
    /** counselling|course → ClosingRankSummary rows; cleared whenever cutoffs or settings change. */
    summaryCache: new Map<string, SummaryRow[]>(),
    seq: 1000,
  };
}

export type MockDb = ReturnType<typeof seed>;

const g = globalThis as unknown as { __neetMock?: MockDb };

/** Bump when seed data changes so a running dev server re-seeds. */
const STORE_VERSION = 3;

export function mockDb(): MockDb {
  if (!g.__neetMock || g.__neetMock.version !== STORE_VERSION) g.__neetMock = seed();
  return g.__neetMock;
}

export const nextId = (prefix: string) => `${prefix}-${++mockDb().seq}`;
