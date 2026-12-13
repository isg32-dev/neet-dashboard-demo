/**
 * Reference data only: plans + default feature access, states, the six counsellings with
 * their rounds / seat types / categories, and predictor settings. No colleges or cutoffs:
 * those come from official PDFs via the admin import (decision 1).
 * Safe to re-run (upserts).  npm run db:seed
 */
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../generated/prisma/client";
import { DEFAULT_GRANTS, FEATURES } from "../lib/access/features";
import { defaultYearWeights } from "../lib/predictor/defaults";
import { BASE_CATEGORIES, COUNSELLINGS, PLANS, ROUNDS, STATES } from "../lib/reference";
import { DISCLAIMER } from "../lib/site";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (see .env.example).");
const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: url }) });

async function main() {
  for (const p of PLANS) {
    // `description` is display copy only (no Plan column).
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { description: _description, ...planRow } = p;
    const plan = await db.plan.upsert({ where: { slug: p.slug }, create: planRow, update: {} });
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
    for (const [j, [code, name, isStray]] of ROUNDS.entries())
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

  await db.predictorSettings.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      yearWeights: defaultYearWeights(),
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
