import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ApplicationEditor } from "@/components/admin/application-editor";
import { ContentTable } from "@/components/admin/content-table";
import { History } from "@/components/admin/history";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { getCounsellings } from "@/lib/data/catalog";
import { listApplications } from "@/lib/data/content";
import { APPLICATION_TYPE_LABEL } from "@/lib/data/types";
import { formatDateTime, isoDateIst } from "@/lib/format";
import { now } from "@/lib/data/runtime";

export const metadata: Metadata = { title: "Applications" };

export default function Page(props: PageProps<"/admin/applications">) {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <Applications searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Applications({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await staffContext();
  const edit = (await searchParams).edit;
  const [list, counsellings] = await Promise.all([listApplications(), getCounsellings(true)]);
  const short = (c: string) => counsellings.find((x) => x.code === c)?.short ?? c;
  if (typeof edit === "string") {
    const a = edit === "new" ? null : list.find((x) => x.id === edit);
    if (edit !== "new" && !a) notFound();
    const start = `${isoDateIst(now())}T10:00:00+05:30`;
    return (
      <>
        <PageHeader crumb={{ label: "Applications", href: "/admin/applications" }} title={a ? "Edit application" : "New application"} description={a ? `Status now: ${a.extended ? "extended" : a.status}` : undefined} />
        <ApplicationEditor
          key={edit}
          counsellings={counsellings.map((c) => ({ code: c.code, name: c.name }))}
          initial={a ? { ...a, startsAt: a.startsAt.toISOString(), endsAt: a.endsAt?.toISOString() ?? null } : { title: "", counselling: "MCC_AIQ", course: "both", type: "registration", startsAt: new Date(start).toISOString(), endsAt: null, officialUrl: null, note: "", plans: ["free", "predictor", "companion"], extended: false, published: false }}
        />
        {a && <History entity="Application" entityId={a.id} />}
      </>
    );
  }
  return (
    <>
      <PageHeader title="Applications" description="Registration, choice filling and result dates. Status follows the dates automatically." actions={<Link href="/admin/applications?edit=new" className={buttonVariants()}>+ New</Link>} />
      <ContentTable
        base="/admin/applications"
        csvName="applications"
        bulk="applications"
        colNames={["Counselling", "Type", "Starts", "Ends", "Clicks", "Published"]}
        rows={list.map((a) => ({ id: a.id, title: a.title, status: a.extended ? "extended" : a.status, cols: { Counselling: short(a.counselling), Type: APPLICATION_TYPE_LABEL[a.type], Starts: formatDateTime(a.startsAt), Ends: a.endsAt ? formatDateTime(a.endsAt) : "—", Clicks: a.clicks, Published: a.published ? "Yes" : "No" } }))}
      />
    </>
  );
}
