import type { Metadata } from "next";
import { Suspense } from "react";

import { History } from "@/components/admin/history";
import { PredictorSettingsForm } from "@/components/admin/predictor-settings-form";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { getCounsellings, getCutoffYears } from "@/lib/data/catalog";
import { getPredictorSettings } from "@/lib/data/predictor";

export const metadata: Metadata = { title: "Predictor settings" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  const { isSuper } = await staffContext();
  const [s, years, counsellings] = await Promise.all([getPredictorSettings(), getCutoffYears(), getCounsellings()]);
  return (
    <>
      <PageHeader title="Predictor settings" description="Year weights and chance thresholds for the college predictor; years and margin for the rank predictor." />
      <PredictorSettingsForm initial={s} canEdit={isSuper} years={years} counsellings={counsellings.map((c) => ({ code: c.code, name: c.name }))} />
      <History entity="PredictorSettings" />
    </>
  );
}
