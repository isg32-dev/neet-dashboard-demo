/**
 * Real reference data (not mock): plans, states, the six counsellings with their rounds, seat types and
 * categories. Used by prisma/seed.ts and by the mock store, so both describe the same counsellings.
 */
import type { PlanSlug } from "./access/features";

export const PLANS: { slug: PlanSlug; name: string; displayPrice: string | null; sortOrder: number; description: string }[] = [
  { slug: "free", name: "Free", displayPrice: "₹0", sortOrder: 0, description: "Rank predictor, AIQ college preview, deadlines and announcements." },
  { slug: "predictor", name: "Predictor", displayPrice: null, sortOrder: 1, description: "Full college predictor for every counselling, seat status, shortlist and compare." },
  { slug: "companion", name: "Companion", displayPrice: null, sortOrder: 2, description: "Everything in Predictor plus ebooks, all videos, webinars and email alerts." },
];

export const STATES = [
  ["UP", "Uttar Pradesh"],
  ["MH", "Maharashtra"],
  ["KA", "Karnataka"],
  ["RJ", "Rajasthan"],
  ["TN", "Tamil Nadu"],
] as const;

export const BASE_CATEGORIES = [
  ["GN", "General"],
  ["EWS", "EWS"],
  ["OBC-NCL", "OBC-NCL"],
  ["SC", "SC"],
  ["ST", "ST"],
] as const;

export const ROUNDS = [
  ["R1", "Round 1", false],
  ["R2", "Round 2", false],
  ["R3", "Round 3", false],
  ["STRAY", "Stray vacancy round", true],
] as const;

export const COUNSELLINGS = [
  {
    code: "MCC_AIQ",
    name: "MCC All India Quota",
    short: "MCC AIQ",
    kind: "aiq" as const,
    state: null as string | null,
    officialUrl: "https://mcc.nic.in/" as string | null,
    note: "15% All India Quota in govt colleges, Deemed, Central (DU/BHU/AMU/Jamia), ESIC, AIIMS & JIPMER.",
    seatTypes: [
      ["AIQ", "All India Quota 15%", false],
      ["DEEMED", "Deemed University", false],
      ["CU", "Central University (DU/BHU/AMU/Jamia)", false],
      ["ESIC", "ESIC (IP quota)", false],
      ["AIIMS", "AIIMS", false],
      ["JIPMER", "JIPMER", false],
      ["NRI", "NRI", false],
    ] as [string, string, boolean][],
  },
  ...STATES.map(([code, name]) => ({
    code: code as string,
    name: `${name} NEET UG counselling`,
    short: name as string,
    kind: "state" as const,
    state: code as string | null,
    officialUrl: null as string | null,
    note: `85% state quota in ${name} govt colleges (domicile needed) plus private and NRI seats.`,
    seatTypes: [
      ["GOVT", "Government (state quota)", true],
      ["PVT", "Private", false],
      ["NRI", "NRI", false],
    ] as [string, string, boolean][],
  })),
];
