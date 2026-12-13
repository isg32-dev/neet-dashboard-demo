import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { History } from "@/components/admin/history";
import { PlansEditor } from "@/components/admin/plans-editor";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { getGrants, getPlans } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Plans & access" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Plans />
    </Suspense>
  );
}

async function Plans() {
  const { isSuper } = await staffContext();
  const [plans, grants] = await Promise.all([getPlans(), getGrants()]);
  return (
    <>
      <PageHeader title="Plans & access" description="What each plan includes. Changes apply to everyone on that plan straight away." actions={<Link href="/admin/plans/assign" className={buttonVariants({ variant: "outline" })}>Bulk assign</Link>} />
      <PlansEditor plans={plans} grants={grants} canEdit={isSuper} />
      <History entity="Plans" />
    </>
  );
}
