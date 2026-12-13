import { FileText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LockCard } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { IcsButton } from "@/components/student/ics-button";
import { ReminderButton } from "@/components/student/reminder-button";
import { Cover } from "@/components/student/cover";
import { VideoPlayer } from "@/components/student/video-player";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getWebinars } from "@/lib/data/content";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Webinar" };

export default function Page(props: PageProps<"/app/webinars/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Webinar params={props.params} />
    </Suspense>
  );
}

async function Webinar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, access } = await studentContext(`/app/webinars/${id}`);
  if (!access.can("webinars"))
    return <LockCard feature="Webinars" includedIn={["companion"]} benefits={["Live Q&A with counsellors", "Recordings of every past session", "Reminders before each one starts"]} />;
  const w = (await getWebinars(user.id)).find((x) => x.id === id);
  if (!w) notFound();
  return (
    <>
      <PageHeader crumb={{ label: "Webinars", href: "/app/webinars" }} title={w.title} description={`${formatDateTime(w.startsAt)} · ${w.durationMin} min · ${w.topic}`} />
      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-4">
          {w.past ? (
            w.hasRecording ? <VideoPlayer id={w.id} youtubeId={w.recordingYoutubeId} unavailable={false} title={w.title} poster={w.thumbnail} /> : (
              <div className="flex flex-col gap-3">
                {w.thumbnail && <Cover hue={250} title="" image={w.thumbnail} sizes="(min-width: 1024px) 700px, 100vw" className="aspect-video rounded-2xl" />}
                <p className="rounded-2xl bg-surface-2 p-4 text-sm text-muted-foreground">The recording will be added soon.</p>
              </div>
            )
          ) : (
            <>
            {w.thumbnail && <Cover hue={250} title="" image={w.thumbnail} sizes="(min-width: 1024px) 700px, 100vw" className="aspect-video rounded-2xl" />}
            <Card className="flex-row flex-wrap items-center gap-3 p-4">
              <span className="flex-1 text-sm">{w.joinable ? "The session is open. Join now." : "The Join button opens 15 minutes before the start."}</span>
              <IcsButton id={w.id} title={w.title} start={w.startsAt.toISOString()} minutes={w.durationMin} url={w.joinUrl} />
              <ReminderButton id={w.id} on={w.reminded} kind="webinar" />
              {w.joinable && <a href={w.joinUrl} target="_blank" rel="noreferrer" className={buttonVariants({ size: "sm" })}>Join</a>}
            </Card>
            </>
          )}
          <p className="text-sm leading-relaxed">{w.description}</p>
          {w.slidesUrl && (
            <a href={w.slidesUrl} target="_blank" rel="noreferrer" className="flex w-fit items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm hover:bg-surface-2"><FileText className="size-4 text-danger" /> Slides (PDF)</a>
          )}
        </div>
        <Card className="gap-2 p-4">
          <h2 className="text-sm font-semibold">Speaker</h2>
          <p className="font-medium">{w.speaker.name}</p>
          <p className="text-sm text-muted-foreground">{w.speaker.bio}</p>
        </Card>
      </div>
    </>
  );
}
