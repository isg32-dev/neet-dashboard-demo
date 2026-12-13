import { Star } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { LockedTeaser } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { ShortlistTable } from "@/components/student/shortlist-table";
import { studentContext } from "@/lib/auth/context";
import { getCollegesByIds } from "@/lib/data/catalog";
import { runCollegePrediction } from "@/lib/data/predictor";
import { getShortlist } from "@/lib/data/student";
import { COLLEGE_TYPE_LABEL } from "@/lib/data/types";
import { formatNumber, formatRupees } from "@/lib/format";

export const metadata: Metadata = { title: "My shortlist" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Shortlist />
    </Suspense>
  );
}

async function Shortlist() {
  const { user, access, profile } = await studentContext("/app/shortlist");
  const header = <PageHeader title="My shortlist" description="Your own priority list. Drag to reorder; notes save when you click away." />;
  if (!access.can("shortlist_compare"))
    return (
      <>
        {header}
        <LockedTeaser feature="Shortlist" includedIn={["predictor", "companion"]} benefits={["Save colleges from any list", "Order them into your own priority list", "Compare up to 4 side by side"]} />
      </>
    );
  const items = await getShortlist(user.id);
  if (items.length === 0)
    return (
      <>
        {header}
        <EmptyState icon={<Star />} title="Your shortlist is empty" description="Shortlist colleges from the predictor or seat status." action={{ label: "Open college predictor", href: "/app/predictors/college" }} />
      </>
    );
  const cols = await getCollegesByIds(items.map((i) => i.collegeId));
  const pred = profile?.rank
    ? await runCollegePrediction({ rank: profile.rank, course: profile.course === "BDS" ? "BDS" : "MBBS", counselling: "MCC_AIQ", category: profile.category, pwd: profile.pwd, domicile: profile.domicile })
    : null;
  const rows = items.flatMap((i) => {
    const c = cols.find((x) => x.id === i.collegeId);
    if (!c) return [];
    const r = pred?.rows.find((x) => x.collegeId === c.id);
    return [{ id: c.id, slug: c.slug, name: c.name, state: c.stateCode, type: COLLEGE_TYPE_LABEL[c.type], chance: r?.chance ?? null, reason: r ? r.reason : profile?.rank ? "No AIQ seats" : "Add your rank", closing: r ? formatNumber(r.mainClosing) : "—", fee: c.fees[0] ? formatRupees(c.fees[0].tuition) : "—", note: i.note }];
  });
  return (
    <>
      {header}
      <ShortlistTable rows={rows} canPrint={access.can("pdf_downloads")} />
    </>
  );
}
