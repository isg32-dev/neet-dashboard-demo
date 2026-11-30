/**
 * Reference data only: plans + default feature access, states, the six counsellings with
 * their rounds / seat types / categories, and predictor settings. No colleges or cutoffs:
 * those come from official PDFs via the admin import (decision 1).
 * Safe to re-run (upserts).  npm run db:seed
 */
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../generated/prisma/client";
import { DEFAULT_GRANTS, FEATURES, type PlanSlug } from "../lib/access/features";
import { DISCLAIMER } from "../lib/site";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (see .env.example).");
const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: url }) });

const PLANS: { slug: PlanSlug; name: string; displayPrice: string | null; sortOrder: number }[] = [
  { slug: "free", name: "Free", displayPrice: "₹0", sortOrder: 0 },
  { slug: "predictor", name: "Predictor", displayPrice: null, sortOrder: 1 },
  { slug: "companion", name: "Companion", displayPrice: null, sortOrder: 2 },
];

const STATES = [
  ["UP", "Uttar Pradesh"],
  ["MH", "Maharashtra"],
  ["KA", "Karnataka"],
  ["RJ", "Rajasthan"],
  ["TN", "Tamil Nadu"],
] as const;

const BASE_CATEGORIES = [
  ["GN", "General"],
  ["EWS", "EWS"],
  ["OBC-NCL", "OBC-NCL"],
  ["SC", "SC"],
  ["ST", "ST"],
] as const;

const COUNSELLINGS = [
  {
    code: "MCC_AIQ",
    name: "MCC All India Quota",
    kind: "aiq" as const,
    state: null,
    officialUrl: "https://mcc.nic.in/",
    seatTypes: [
      ["AIQ", "All India Quota 15%", false],
      ["DEEMED", "Deemed University", false],
      ["CU", "Central University (DU/BHU/AMU/Jamia)", false],
      ["ESIC", "ESIC (IP quota)", false],
      ["AIIMS", "AIIMS", false],
      ["JIPMER", "JIPMER", false],
      ["NRI", "NRI", false],
    ],
  },
  ...STATES.map(([code, name]) => ({
    code,
    name: `${name} NEET UG counselling`,
    kind: "state" as const,
    state: code,
    officialUrl: null,
    seatTypes: [
      ["GOVT", "Government (state quota)", true],
      ["PVT", "Private", false],
      ["NRI", "NRI", false],
    ],
  })),
];

async function main() {
  for (const p of PLANS) {
    const plan = await db.plan.upsert({ where: { slug: p.slug }, create: p, update: {} });
    for (const feature of Object.keys(FEATURES) as (keyof typeof FEATURES)[]) {
      const g = DEFAULT_GRANTS[p.slug][feature];
      await db.planFeature.upsert({
        where: { planId_feature: { planId: plan.id, feature } },
        create: { planId: plan.id, feature, enabled: g.enabled, limit: g.limit },
        update: {},
      });
    }
  }

  for (const [code, name] of STATES) await db.state.upsert({ where: { code }, create: { code, name }, update: { name } });

  for (const [i, c] of COUNSELLINGS.entries()) {
    const stateId = c.state ? (await db.state.findUniqueOrThrow({ where: { code: c.state } })).id : null;
    const counselling = await db.counselling.upsert({
      where: { code: c.code },
      create: { code: c.code, name: c.name, kind: c.kind, stateId, officialUrl: c.officialUrl, sortOrder: i },
      update: {},
    });
    const rounds = [
      ["R1", "Round 1", false],
      ["R2", "Round 2", false],
      ["R3", "Round 3", false],
      ["STRAY", "Stray vacancy round", true],
    ] as const;
    for (const [j, [code, name, isStray]] of rounds.entries())
      await db.round.upsert({
        where: { counsellingId_code: { counsellingId: counselling.id, code } },
        create: { counsellingId: counselling.id, code, name, isStray, sortOrder: j },
        update: {},
      });
    for (const [j, [code, name, requiresDomicile]] of c.seatTypes.entries())
      await db.seatType.upsert({
        where: { counsellingId_code: { counsellingId: counselling.id, code: code as string } },
        create: { counsellingId: counselling.id, code: code as string, name: name as string, requiresDomicile: requiresDomicile as boolean, sortOrder: j },
        update: {},
      });
    for (const [j, [code, name]] of BASE_CATEGORIES.entries())
      await db.category.upsert({
        where: { counsellingId_code: { counsellingId: counselling.id, code } },
        create: { counsellingId: counselling.id, code, name, sortOrder: j },
        update: {},
      });
  }

  const thisYear = new Date().getFullYear();
  await db.predictorSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      yearWeights: { [thisYear]: 0.5, [thisYear - 1]: 0.3, [thisYear - 2]: 0.2 },
      disclaimer: DISCLAIMER,
    },
    update: {},
  });

  console.log("Seeded plans, states, counsellings and predictor settings.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
