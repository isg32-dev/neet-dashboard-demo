import type { Metadata } from "next";
import { Suspense } from "react";

import { History } from "@/components/admin/history";
import { SiteEditor } from "@/components/admin/site-editor";
import { SiteTabs } from "@/components/admin/site-tabs";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { getSite } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Site content" };

export default function Page() {
  return (
    <>
      <PageHeader title="Site content" description="What the public site says. Changes go live when you save." />
      <SiteTabs active="landing" />
      <Suspense fallback={<PageSkeleton />}>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  await staffContext();
  const site = await getSite();
  return (
    <>
      <SiteEditor section="landing" initial={site} />
      <History entity="SiteContent" />
    </>
  );
}
