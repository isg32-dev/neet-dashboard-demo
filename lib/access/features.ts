/**
 * Every gated feature, with the defaults from design/04 §2 and the Plans & access wireframe.
 * The live values come from the PlanFeature table (edited by a super admin); these defaults
 * only seed it and act as a fallback if a row is missing.
 */
export const FEATURES = {
  rank_predictor: { label: "Rank predictor" },
  college_predictor_results: { label: "College predictor: results", limits: ["top5", "all"] },
  college_predictor_counsellings: { label: "College predictor: counsellings", limits: ["aiq_only", "all"] },
  seat_status: { label: "Seat status & cutoff explorer" },
  shortlist_compare: { label: "Shortlist & compare" },
  college_pages: { label: "College pages: cutoffs & seats tabs", limits: ["basic", "full"] },
  announcements: { label: "Announcements & applications" },
  email_alerts: { label: "Email alerts & reminders" },
  ebooks: { label: "Ebooks", limits: ["samples", "all"] },
  videos: { label: "Videos", limits: ["free_only", "all"] },
  webinars: { label: "Webinars" },
  pdf_downloads: { label: "PDF downloads (predictions, shortlist)" },
} as const satisfies Record<string, { label: string; limits?: readonly string[] }>;

export type Feature = keyof typeof FEATURES;
export type PlanSlug = "free" | "predictor" | "companion";
export type Grant = { enabled: boolean; limit: string | null };

const on = (limit: string | null = null): Grant => ({ enabled: true, limit });
const off: Grant = { enabled: false, limit: null };

export const DEFAULT_GRANTS: Record<PlanSlug, Record<Feature, Grant>> = {
  free: {
    rank_predictor: on(),
    college_predictor_results: on("top5"),
    college_predictor_counsellings: on("aiq_only"),
    seat_status: off,
    shortlist_compare: off,
    college_pages: on("basic"),
    announcements: on(),
    email_alerts: off,
    ebooks: on("samples"),
    videos: on("free_only"),
    webinars: off,
    pdf_downloads: off,
  },
  predictor: {
    rank_predictor: on(),
    college_predictor_results: on("all"),
    college_predictor_counsellings: on("all"),
    seat_status: on(),
    shortlist_compare: on(),
    college_pages: on("full"),
    announcements: on(),
    email_alerts: off,
    ebooks: on("samples"),
    videos: on("free_only"),
    webinars: off,
    pdf_downloads: off,
  },
  companion: {
    rank_predictor: on(),
    college_predictor_results: on("all"),
    college_predictor_counsellings: on("all"),
    seat_status: on(),
    shortlist_compare: on(),
    college_pages: on("full"),
    announcements: on(),
    email_alerts: on(),
    ebooks: on("all"),
    videos: on("all"),
    webinars: on(),
    pdf_downloads: on(),
  },
};
