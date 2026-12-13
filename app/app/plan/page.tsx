import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { PlanTable } from "@/components/shared/plan-table";
import { CancelRequest, UpgradeForm } from "@/components/student/upgrade-form";
import { Card } from "@/components/ui/card";
import type { PlanSlug } from "@/lib/access/features";
import { studentContext } from "@/lib/auth/context";
import { getGrants, getPlans, getSite } from "@/lib/data/admin";
import { getMyUpgradeRequest, getPlanHistory } from "@/lib/data/student";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "My plan" };

export default function Page(props: PageProps<"/app/plan">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyPlan searchParams={props.searchParams} />
    </Suspense>
  );
}

async function MyPlan({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { user, access } = await studentContext("/app/plan");
  const sp = await searchParams;
  const [plans, grants, history, request, site] = await Promise.all([getPlans(), getGrants(), getPlanHistory(user.id), getMyUpgradeRequest(user.id), getSite()]);
  const highlight = (["predictor", "companion"] as const).find((p) => p === sp.highlight);
  const info = plans.find((p) => p.slug === access.plan.slug)!;
  const cur = history.find((s) => !s.revokedAt && (!s.endsAt || s.endsAt > new Date(0)) && s.plan === access.plan.slug);
  const upgrades = plans.filter((p) => p.slug !== "free" && p.slug !== access.plan.slug && p.visible);
  return (
    <>
      <PageHeader title="My plan" />
      <Card className="gap-3 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{info.name}</h2>
          <span className="text-sm text-muted-foreground">
            {access.plan.slug === "free" ? "Free forever" : <>Started {cur ? formatDate(cur.startsAt) : "—"} · {access.plan.endsAt ? `ends ${formatDate(access.plan.endsAt)}` : "no expiry"}</>}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{info.description}</p>
        <ul className="grid gap-1.5 text-sm sm:grid-cols-2">{info.bullets.map((b) => <li key={b}>• {b}</li>)}</ul>
      </Card>

      {upgrades.length > 0 && (
        <Card className="gap-4 p-5">
          <h2 className="font-semibold">Upgrade</h2>
          {request ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-info-soft px-4 py-3 text-sm text-info">
              <span>Request for <strong>{plans.find((p) => p.slug === request.plan)?.name}</strong> sent on {formatDate(request.createdAt)} · Our team will contact you by {request.contact}.</span>
              <CancelRequest />
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground whitespace-pre-line">{site.howToBuy}</p>
              <UpgradeForm plans={upgrades.map((p) => ({ slug: p.slug, name: p.name }))} initial={(highlight ?? upgrades[0]!.slug) as PlanSlug} />
            </>
          )}
        </Card>
      )}

      <PlanTable plans={plans} grants={grants} highlight={highlight} current={access.plan.slug} />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Plan history</h2>
        {history.length === 0 ? <p className="text-sm text-muted-foreground">No paid plans yet.</p> : (
          <Card className="gap-0 p-0">
            {history.map((s) => (
              <div key={s.id} className="flex flex-wrap justify-between gap-2 border-t border-border px-4 py-3 text-sm first:border-0">
                <span className="font-medium">{plans.find((p) => p.slug === s.plan)?.name}</span>
                <span className="text-muted-foreground">{formatDate(s.startsAt)} → {s.endsAt ? formatDate(s.endsAt) : "no expiry"}{s.revokedAt && ` · ended ${formatDate(s.revokedAt)}`}</span>
              </div>
            ))}
          </Card>
        )}
      </section>
    </>
  );
}
