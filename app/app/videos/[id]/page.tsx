import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LockCard } from "@/components/shared/locked";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { duration, VideoCard } from "@/components/student/video-card";
import { VideoPlayer } from "@/components/student/video-player";
import { WatchedButton } from "@/components/student/watched-button";
import { studentContext } from "@/lib/auth/context";
import { stateName } from "@/lib/data/catalog";
import { getVideosFor } from "@/lib/data/content";

export const metadata: Metadata = { title: "Video" };

export default function Page(props: PageProps<"/app/videos/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Player params={props.params} />
    </Suspense>
  );
}

async function Player({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, access } = await studentContext(`/app/videos/${id}`);
  const { videos } = await getVideosFor(user.id, access.plan.slug, access.limit("videos"));
  const v = videos.find((x) => x.id === id);
  if (!v) notFound();
  const related = videos.filter((x) => x.id !== v.id && (x.topic === v.topic || x.states.some((s) => v.states.includes(s)))).slice(0, 4);
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-4">
        <Link href="/app/videos" className="text-[13px] text-muted-foreground hover:text-fg">Videos</Link>
        {v.locked ? (
          <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-surface-2 p-6">
            {v.thumbnail && <Image src={v.thumbnail} alt="" fill sizes="(min-width: 1280px) 900px, 100vw" className="scale-110 object-cover opacity-40 blur-md" />}
            <LockCard feature="This video" includedIn={["companion"]} benefits={["Every video and playlist", "Webinars with counsellors", "Ebooks for every state"]} />
          </div>
        ) : (
          <VideoPlayer id={v.id} youtubeId={v.youtubeId} unavailable={v.status === "unavailable"} title={v.title} poster={v.thumbnail} />
        )}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">{v.title}</h1>
            <p className="text-sm text-muted-foreground">
              {v.source === "curated" ? <>Curated from <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(v.channel)}`} target="_blank" rel="noreferrer" className="font-medium text-brand">{v.channel} ↗</a></> : "NEET Companion"} · {duration(v.durationSec)}
            </p>
          </div>
          {!v.locked && <WatchedButton id={v.id} on={v.watched} />}
        </div>
        {v.notes && <p className="rounded-2xl border border-border bg-surface p-4 text-sm leading-relaxed">{v.notes}</p>}
        <div className="flex flex-wrap gap-1.5">
          {[v.topic, ...v.states.map(stateName)].map((t) => <span key={t} className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs">{t}</span>)}
        </div>
      </div>
      <aside className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold">Related</h2>
        {related.length === 0 ? <p className="text-sm text-muted-foreground">Nothing related yet.</p> : related.map((r) => <VideoCard key={r.id} v={r} />)}
      </aside>
    </div>
  );
}
