import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ContentTable } from "@/components/admin/content-table";
import { EbookEditor } from "@/components/admin/ebook-editor";
import { History } from "@/components/admin/history";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { getStates } from "@/lib/data/catalog";
import { getImageLibrary, listEbooks } from "@/lib/data/content";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Ebooks" };

export default function Page(props: PageProps<"/admin/ebooks">) {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <Ebooks searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Ebooks({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await staffContext();
  const edit = (await searchParams).edit;
  const [list, states, library] = await Promise.all([listEbooks(), getStates(), getImageLibrary()]);
  if (typeof edit === "string") {
    const e = edit === "new" ? null : list.find((x) => x.id === edit);
    if (edit !== "new" && !e) notFound();
    return (
      <>
        <PageHeader crumb={{ label: "Ebooks", href: "/admin/ebooks" }} title={e ? "Edit ebook" : "New ebook"} />
        <EbookEditor key={edit} library={library} states={states.map((s) => ({ value: s.code, label: s.name }))} initial={e ?? { title: "", description: "", topic: "Counselling process", states: [], course: "both", plans: ["companion"], freeSample: false, allowDownload: false, pinned: false, pages: 6, versionNote: "", status: "draft", hue: 250, thumbnail: null }} />
        {e && <History entity="Ebook" entityId={e.id} />}
      </>
    );
  }
  return (
    <>
      <PageHeader title="Ebooks" description="PDF guides. Locked ones never send the file to plans without access." actions={<Link href="/admin/ebooks?edit=new" className={buttonVariants()}>+ New</Link>} />
      <ContentTable
        base="/admin/ebooks"
        csvName="ebooks"
        colNames={["Topic", "States", "Plans", "Opens", "Downloads", "Updated"]}
        rows={list.map((e) => ({ id: e.id, title: e.title, status: e.status, image: e.thumbnail, cols: { Topic: e.topic, States: e.states.join(", ") || "All", Plans: e.freeSample ? "Free sample" : e.plans.join(", "), Opens: formatNumber(e.opens), Downloads: e.allowDownload ? formatNumber(e.downloads) : "off", Updated: formatDate(e.updatedAt) } }))}
      />
    </>
  );
}
