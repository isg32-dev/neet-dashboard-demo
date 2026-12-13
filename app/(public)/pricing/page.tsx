import type { Metadata } from "next";
import { Suspense } from "react";

import { FaqList } from "@/components/public/faq-list";
import { PlanCards } from "@/components/public/plan-cards";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { PlanTable } from "@/components/shared/plan-table";
import { getGrants, getPlans, getSite } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Pricing" };

export default function Page() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6">
      <header className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Plans</h1>
        <p className="text-muted-foreground">Start free. Upgrade for the full college list, state counsellings and the companion content.</p>
      </header>
      <Suspense fallback={<PageSkeleton />}>
        <Body />
      </Suspense>
    </div>
  );
}

async function Body() {
  const [plans, grants, site] = await Promise.all([getPlans(), getGrants(), getSite()]);
  return (
    <>
      <PlanCards plans={plans} />
      <p className="rounded-2xl bg-info-soft px-5 py-4 text-center text-sm text-info">{site.howToBuy}</p>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Compare every feature</h2>
        <PlanTable plans={plans} grants={grants} />
      </section>
      <FaqList faqs={site.faqs.filter((f) => f.page === "pricing")} />
    </>
  );
}
