import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PredictorTabs } from "@/components/predictor/predictor-tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { DeletePrediction } from "@/components/student/delete-prediction";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getCounsellings } from "@/lib/data/catalog";
import { getPredictions } from "@/lib/data/student";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Prediction history" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <History />
    </Suspense>
  );
}

async function History() {
  const { user } = await studentContext("/app/predictors/history");
  const [list, counsellings] = await Promise.all([getPredictions(user.id), getCounsellings(true)]);
  return (
    <>
      <PageHeader title="Prediction history" description="Open one to run it again on the latest data." />
      <PredictorTabs active="history" />
      {list.length === 0 ? (
        <EmptyState title="No predictions yet" action={{ label: "Predict my rank", href: "/app/predictors/rank" }} />
      ) : (
        <Card className="gap-0 p-0">
          <ul className="divide-y divide-border">
            {list.map((p) => {
              const href =
                p.kind === "rank"
                  ? `/rank-predictor?score=${p.inputs.score}`
                  : `/app/predictors/college?rank=${p.inputs.rank}&counselling=${p.inputs.counselling}&category=${encodeURIComponent(p.inputs.category)}&course=${p.inputs.course}${p.inputs.pwd ? "&pwd=1" : ""}`;
              return (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <span className="w-28 shrink-0 rounded-full bg-surface-2 px-2.5 py-0.5 text-center text-xs font-medium">{p.kind === "rank" ? "Rank" : "College"}</span>
                  <Link href={href} className="flex min-w-0 flex-1 flex-col hover:text-brand">
                    {p.kind === "rank" ? (
                      <>
                        <span className="text-sm font-medium">Score {p.inputs.score}{p.inputs.category && ` · ${p.inputs.category}`}{p.inputs.pwd && " · PwD"}</span>
                        <span className="text-xs text-muted-foreground">Rank {formatNumber(p.summary.low)} – {formatNumber(p.summary.high)}</span>
                      </>
                    ) : (
                      <>
                        <span className="text-sm font-medium">Rank {formatNumber(p.inputs.rank)} · {counsellings.find((c) => c.code === p.inputs.counselling)?.short ?? p.inputs.counselling} · {p.inputs.category} · {p.inputs.course}</span>
                        <span className="text-xs text-muted-foreground">{p.summary.good} good · {p.summary.may} may get · {p.summary.tough} tough</span>
                      </>
                    )}
                  </Link>
                  <span className="text-xs text-muted-foreground max-sm:hidden">{formatDateTime(p.createdAt)}</span>
                  <DeletePrediction id={p.id} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </>
  );
}
