import type { Metadata } from "next";
import { Suspense } from "react";

import { FaqList } from "@/components/public/faq-list";
import { PublicCollegeForm } from "@/components/public/public-college-form";
import { RedirectSignedIn } from "@/components/public/redirect-signed-in";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getSite } from "@/lib/data/admin";
import { getCounsellings, getStates } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "NEET college predictor", description: "See how many MBBS and BDS colleges match your NEET rank across MCC and state counselling." };

export default function Page() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <Suspense>
        <RedirectSignedIn to="/app/predictors/college" />
      </Suspense>
      <Suspense fallback={<PageSkeleton />}>
        <Body />
      </Suspense>
    </div>
  );
}

async function Body() {
  const [counsellings, states, site] = await Promise.all([getCounsellings(), getStates(), getSite()]);
  return (
    <>
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">NEET college predictor</h1>
        <p className="text-muted-foreground">Covers {counsellings.map((c) => c.short).join(", ")} counselling.</p>
      </header>
      <PublicCollegeForm states={states} counsellings={counsellings.map((c) => ({ code: c.code, name: c.name, requiresDomicile: c.seatTypes.some((s) => s.requiresDomicile), stateCode: c.stateCode, categories: c.categories }))} />
      <FaqList faqs={site.faqs.filter((f) => f.page === "college")} />
    </>
  );
}
