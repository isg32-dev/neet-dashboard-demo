import type { Metadata } from "next";
import { Suspense } from "react";

import { EmailTemplates } from "@/components/admin/email-templates";
import { SiteTabs } from "@/components/admin/site-tabs";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { getEmailTemplates } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Email templates" };

export default function Page() {
  return (
    <>
      <PageHeader title="Site content" description="Emails are sent by Resend in production; demo mode only logs them." />
      <SiteTabs active="emails" />
      <Suspense fallback={<PageSkeleton />}>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  const { isSuper } = await staffContext();
  return <EmailTemplates templates={await getEmailTemplates()} canEdit={isSuper} />;
}
