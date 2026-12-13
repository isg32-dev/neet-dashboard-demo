import { Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { LockedTeaser } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Cover } from "@/components/student/cover";
import { IcsButton } from "@/components/student/ics-button";
import { ReminderButton } from "@/components/student/reminder-button";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getWebinars } from "@/lib/data/content";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Webinars" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/app/webinars">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Webinars searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Webinars({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access } = await studentContext("/app/webinars");
  const header = <PageHeader title="Webinars" description="Live sessions with counsellors, and recordings of past ones." />;
  if (!access.can("webinars"))
    return (
      <>
        {header}
        <LockedTeaser feature="Webinars" includedIn={["companion"]} benefits={["Live Q&A with counsellors", "Recordings of every past session", "Reminders before each one starts"]} />
      </>
    );
  const sp = await searchParams;
  const all = await getWebinars(user.id);
  const topic = one(sp.topic);
  const year = one(sp.year);
  const upcoming = all.filter((w) => !w.past && (!topic || w.topic === topic));
  const past = all.filter((w) => w.past && (!topic || w.topic === topic) && (!year || String(w.startsAt.getUTCFullYear()) === year)).reverse();
  const years = [...new Set(all.filter((w) => w.past).map((w) => w.startsAt.getUTCFullYear()))];
  const topics = [...new Set(all.map((w) => w.topic))];
  const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";
  return (
    <>
      {header}
      <form className="flex flex-wrap gap-2" action="/app/webinars">
        <select name="topic" defaultValue={topic ?? ""} className={sel} aria-label="Topic"><option value="">All topics</option>{topics.map((t) => <option key={t}>{t}</option>)}</select>
        <select name="year" defaultValue={year ?? ""} className={sel} aria-label="Year"><option value="">All years</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Upcoming</h2>
        {upcoming.length === 0 ? (
          <EmptyState icon={<Video />} title="No upcoming webinars" description="We’ll notify you when one is scheduled." />
        ) : (
          upcoming.map((w) => (
            <Card key={w.id} className="gap-4 p-4 md:flex-row md:items-center">
              <Cover hue={250} title="" image={w.thumbnail} sizes="176px" className="aspect-video w-full shrink-0 md:w-44" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2 text-xs">
                  {w.live && <span className="rounded-full bg-danger px-2 py-0.5 font-bold text-white">LIVE</span>}
                  <span className="rounded-full bg-surface-2 px-2 py-0.5">{w.topic}</span>
                  <span className="text-muted-foreground">{formatDateTime(w.startsAt)} · {w.durationMin} min</span>
                </div>
                <Link href={`/app/webinars/${w.id}`} className="font-semibold hover:text-brand">{w.title}</Link>
                <p className="text-sm text-muted-foreground">with {w.speaker.name}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <IcsButton id={w.id} title={w.title} start={w.startsAt.toISOString()} minutes={w.durationMin} url={w.joinUrl} />
                <ReminderButton id={w.id} on={w.reminded} kind="webinar" />
                {w.joinable ? (
                  <a href={w.joinUrl} target="_blank" rel="noreferrer" className={buttonVariants({ size: "sm" })}>Join</a>
                ) : (
                  <span className={cn(buttonVariants({ size: "sm" }), "pointer-events-none opacity-50")} title="Opens 15 minutes before the start">Join</span>
                )}
              </div>
            </Card>
          ))
        )}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Past recordings</h2>
        {past.length === 0 ? <p className="text-sm text-muted-foreground">No recordings yet.</p> : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {past.map((w, i) => (
              <Link key={w.id} href={`/app/webinars/${w.id}`} className="group flex flex-col gap-2">
                <Cover hue={[200, 140, 40, 250, 10][i % 5]!} title={w.title} sub={w.hasRecording ? "Recording" : "Recording soon"} image={w.thumbnail} className="aspect-video" />
                <span className="text-xs text-muted-foreground">{formatDateTime(w.startsAt)} · {w.speaker.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
