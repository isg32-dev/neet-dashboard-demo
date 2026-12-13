import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ContentTable } from "@/components/admin/content-table";
import { History } from "@/components/admin/history";
import { WebinarEditor } from "@/components/admin/webinar-editor";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { getImageLibrary, getWebinars } from "@/lib/data/content";
import { now } from "@/lib/data/runtime";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Webinars" };

export default function Page(props: PageProps<"/admin/webinars">) {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <Webinars searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Webinars({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await staffContext();
  const edit = (await searchParams).edit;
  const [list, library] = await Promise.all([getWebinars(null), getImageLibrary()]);
  if (typeof edit === "string") {
    const w = edit === "new" ? null : list.find((x) => x.id === edit);
    if (edit !== "new" && !w) notFound();
    const start = new Date(now().getTime() + 7 * 86400000);
    return (
      <>
        <PageHeader crumb={{ label: "Webinars", href: "/admin/webinars" }} title={w ? "Edit webinar" : "Schedule a webinar"} />
        <WebinarEditor
          key={edit}
          ended={!!w?.past}
          library={library}
          initial={w ? { ...w, startsAt: w.startsAt.toISOString() } : { title: "", description: "", topic: "", speaker: { name: "", bio: "" }, startsAt: start.toISOString(), durationMin: 60, joinUrl: "", recordingYoutubeId: null, hasRecording: false, slides: false, plans: ["companion"], status: "draft", thumbnail: null }}
        />
        {w && <History entity="Webinar" entityId={w.id} />}
      </>
    );
  }
  return (
    <>
      <PageHeader title="Webinars" description="Live sessions. Students get a reminder one hour before." actions={<Link href="/admin/webinars?edit=new" className={buttonVariants()}>+ Schedule</Link>} />
      <ContentTable
        base="/admin/webinars"
        csvName="webinars"
        colNames={["When", "Speaker", "Plans", "Live", "Recording"]}
        rows={list.map((w) => ({ id: w.id, title: w.title, image: w.thumbnail, status: w.status === "published" ? (w.live ? "live" : w.past ? "ended" : "scheduled") : w.status, cols: { When: formatDateTime(w.startsAt), Speaker: w.speaker.name, Plans: w.plans.join(", "), Live: w.live ? "Now" : w.past ? "Ended" : "Upcoming", Recording: w.hasRecording ? "Yes" : w.past ? "Missing" : "—" } }))}
      />
    </>
  );
}
