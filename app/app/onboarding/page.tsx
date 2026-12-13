import type { Metadata } from "next";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/shared/page-skeleton";
import { OnboardingWizard } from "@/components/student/onboarding-wizard";
import { studentContext } from "@/lib/auth/context";
import { getCounsellings, getStates } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Set up your profile" };

export default function Page(props: PageProps<"/app/onboarding">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Onboarding searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Onboarding({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { profile } = await studentContext("/app/onboarding");
  const raw = (await searchParams).next;
  const next = typeof raw === "string" && raw.startsWith("/app/") ? raw : undefined;
  // A rank typed on the public college predictor pre-fills step 1.
  const handoffRank = next ? Number(new URL(next, "http://x").searchParams.get("rank")) || null : null;
  const [states, counsellings] = await Promise.all([getStates(), getCounsellings()]);
  return <OnboardingWizard initial={{ ...profile, rank: profile?.rank ?? handoffRank }} next={next} states={states} counsellings={counsellings.map((c) => ({ code: c.code, name: c.name }))} canSkip={!profile?.skippedOnboarding} />;
}
