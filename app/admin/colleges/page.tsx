import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { hasCutoffs, listColleges } from "@/lib/data/catalog";
import { COLLEGE_TYPE_LABEL } from "@/lib/data/types";
import { formatDate } from "@/lib/format";
import { CollegesTable } from "./colleges-table";

export const metadata: Metadata = { title: "Colleges" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton rows={10} />}>
      <Colleges />
    </Suspense>
  );
}

async function Colleges() {
  await staffContext();
  const list = await listColleges({ includeUnpublished: true });
  const rows = await Promise.all(list.map(async (c) => ({ id: c.id, name: c.name, city: c.city, state: c.stateCode, type: COLLEGE_TYPE_LABEL[c.type], mbbs: c.seats.MBBS, bds: c.seats.BDS, hasCutoffs: await hasCutoffs(c.id), published: c.published, updated: formatDate(c.updatedAt) })));
  return (
    <>
      <PageHeader
        title="Colleges"
        description="Every college the predictors and seat status use. Codes match rows in imports."
        actions={<Link href="/admin/colleges/new" className={buttonVariants()}>+ New college</Link>}
      />
      <CollegesTable rows={rows} states={[...new Set(rows.map((r) => r.state))].sort()} types={[...new Set(rows.map((r) => r.type))].sort()} />
    </>
  );
}
