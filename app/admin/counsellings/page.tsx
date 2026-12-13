import type { Metadata } from "next";
import { Suspense } from "react";

import { CounsellingEditor } from "@/components/admin/counselling-editor";
import { History } from "@/components/admin/history";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { getCounsellings } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "Counsellings" };

export default function Page(props: PageProps<"/admin/counsellings">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Counsellings searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Counsellings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await staffContext();
  const adding = (await searchParams).new === "1";
  const list = await getCounsellings(true);
  return (
    <>
      <PageHeader title="Counsellings" description="Rounds, seat types and categories here drive the predictor and seat status filters." actions={!adding && <a href="/admin/counsellings?new=1" className="text-sm font-medium text-brand">+ New counselling</a>} />
      {adding && (
        <CounsellingEditor isNew initial={{ code: "", name: "", short: "", kind: "state", stateCode: null, officialUrl: null, active: false, courses: ["MBBS", "BDS"], note: "", rounds: [{ code: "R1", name: "Round 1", isStray: false, order: 1 }], seatTypes: [{ code: "GOVT", name: "Govt quota", requiresDomicile: true }], categories: [{ code: "GN", name: "General" }] }} />
      )}
      <div className="flex flex-col gap-3">{list.map((c) => <CounsellingEditor key={c.code} initial={c} />)}</div>
      <History entity="Counselling" />
    </>
  );
}
