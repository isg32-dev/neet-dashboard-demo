import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AnnouncementEditor } from "@/components/admin/announcement-editor";
import { AnnouncementsTable } from "@/components/admin/announcements-table";
import { History } from "@/components/admin/history";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { getCounsellings } from "@/lib/data/catalog";
import { listAnnouncements } from "@/lib/data/content";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Announcements" };

export default function Page(props: PageProps<"/admin/announcements">) {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <Announcements searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Announcements({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await staffContext();
  const edit = (await searchParams).edit;
  const [list, counsellings] = await Promise.all([listAnnouncements(), getCounsellings(true)]);
  const short = (c: string) => counsellings.find((x) => x.code === c)?.short ?? c;
  if (typeof edit === "string") {
    const a = edit === "new" ? null : list.find((x) => x.id === edit);
    if (edit !== "new" && !a) notFound();
    return (
      <>
        <PageHeader crumb={{ label: "Announcements", href: "/admin/announcements" }} title={a ? "Edit announcement" : "New announcement"} />
        <AnnouncementEditor
          key={edit}
          counsellings={counsellings.map((c) => ({ value: c.code, label: c.short }))}
          initial={a ? { ...a, publishAt: a.status === "scheduled" && a.publishedAt ? a.publishedAt.toISOString() : null } : { title: "", summary: "", body: "", category: "notice", officialUrl: null, attachments: [], counsellings: ["MCC_AIQ"], plans: ["free", "predictor", "companion"], pinned: false, status: "draft", publishAt: null, notified: false }}
        />
        {a && <History entity="Announcement" entityId={a.id} />}
      </>
    );
  }
  return (
    <>
      <PageHeader title="Announcements" description="Official updates students see in their feed." actions={<Link href="/admin/announcements?edit=new" className={buttonVariants()}>+ New</Link>} />
      <AnnouncementsTable rows={list.map((a) => ({ id: a.id, title: a.title, tags: a.counsellings.map(short).join(", "), status: a.status, published: a.publishedAt ? formatDateTime(a.publishedAt) : "—", views: a.views, clicks: a.clicks, notified: a.notified ? "Yes" : "No" }))} />
    </>
  );
}
