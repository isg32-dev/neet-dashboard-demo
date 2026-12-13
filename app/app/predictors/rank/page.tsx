import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { OfficialRank } from "@/components/predictor/official-rank";
import { RankForm } from "@/components/predictor/rank-form";
import { studentContext } from "@/lib/auth/context";
import { PredictorTabs } from "@/components/predictor/predictor-tabs";

export const metadata: Metadata = { title: "Rank predictor" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RankPredictor />
    </Suspense>
  );
}

async function RankPredictor() {
  const { profile } = await studentContext("/app/predictors/rank");
  return (
    <>
      <PageHeader title="Rank predictor" description="Based on the marks-vs-rank data from the last 3 years. Results are saved to your history." actions={<Link href="/app/predictors/history" className="text-sm font-medium text-brand">History</Link>} />
      <PredictorTabs active="rank" />
      <RankForm initial={{ score: profile?.score ?? undefined, category: profile?.category, pwd: profile?.pwd }} signedIn inApp />
      <OfficialRank current={profile?.rankKind === "official" ? profile.rank : null} />
    </>
  );
}
