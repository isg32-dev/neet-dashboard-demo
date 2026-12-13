import "server-only";

import { activeSubscription } from "@/lib/data/student";
import { db } from "@/lib/db";
import { mockDb } from "@/lib/mock/store";
import { isMock } from "@/lib/mode";
import { DEFAULT_GRANTS, type Feature, type Grant, type PlanSlug } from "./features";

/**
 * The single place plan rules are decided. Pages, Server Actions and API routes ask
 * `getAccess(userId)` and never compare plan names themselves. Locked data must not be
 * fetched at all: check `can()` before the query, not after (design/04 §2).
 */
export type Access = {
  plan: { slug: PlanSlug; name: string; endsAt: Date | null };
  can: (feature: Feature) => boolean;
  limit: (feature: Feature) => string | null;
};

export async function getAccess(userId: string | null): Promise<Access> {
  if (isMock) {
    // MOCK — see MOCKDATA.md: plan from the mock store, grants editable in Admin → Plans & access.
    const sub = userId ? activeSubscription(userId) : null;
    const slug: PlanSlug = sub?.plan ?? "free";
    const m = mockDb();
    const grant = (f: Feature) => m.grants[slug]?.[f] ?? DEFAULT_GRANTS[slug][f];
    return {
      plan: { slug, name: m.plans.find((p) => p.slug === slug)?.name ?? slug, endsAt: sub?.endsAt ?? null },
      can: (f) => grant(f).enabled,
      limit: (f) => (grant(f).enabled ? grant(f).limit : null),
    };
  }
  const now = new Date();
  const sub = userId
    ? await db.subscription.findFirst({
        where: {
          userId,
          revokedAt: null,
          startsAt: { lte: now },
          OR: [{ endsAt: null }, { endsAt: { gt: now } }],
        },
        orderBy: { startsAt: "desc" },
        include: { plan: { include: { features: true } } },
      })
    : null;

  const plan = sub?.plan ?? (await db.plan.findUnique({ where: { slug: "free" }, include: { features: true } }));
  const slug = (plan?.slug ?? "free") as PlanSlug;
  const grants = new Map<string, Grant>(plan?.features.map((f) => [f.feature, { enabled: f.enabled, limit: f.limit }]));
  const grant = (f: Feature) => grants.get(f) ?? DEFAULT_GRANTS[slug]?.[f] ?? { enabled: false, limit: null };

  return {
    plan: { slug, name: plan?.name ?? "Free", endsAt: sub?.endsAt ?? null },
    can: (f) => grant(f).enabled,
    limit: (f) => (grant(f).enabled ? grant(f).limit : null),
  };
}
