import type { Metadata } from "next";
import { Suspense } from "react";

import { BulkAssign } from "@/components/admin/bulk-assign";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { getSettings } from "@/lib/data/admin";
import { now } from "@/lib/data/runtime";
import { isoDateIst } from "@/lib/format";

export const metadata: Metadata = { title: "Bulk assign" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Assign />
    </Suspense>
  );
}

async function Assign() {
  await staffContext();
  const settings = await getSettings();
  const t = now();
  return (
    <>
      <PageHeader crumb={{ label: "Plans & access", href: "/admin/plans" }} title="Bulk assign" description="Paste emails or upload a CSV, check the matches, then assign a plan to all of them." />
      <BulkAssign today={isoDateIst(t)} defaultEnd={isoDateIst(new Date(t.getTime() + settings.defaultValidityDays * 86400000))} />
    </>
  );
}
