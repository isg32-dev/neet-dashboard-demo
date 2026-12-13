import { ListVideo, Lock, PlaySquare } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Cover } from "@/components/student/cover";
import { VideoCard } from "@/components/student/video-card";
import { studentContext } from "@/lib/auth/context";
import { getStates } from "@/lib/data/catalog";
import { getVideosFor } from "@/lib/data/content";
import { VIDEO_TOPICS } from "@/lib/data/types";

export const metadata: Metadata = { title: "Videos" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/app/videos">) {
  return (
    <Suspense fallback={<PageSkeleton rows={4} />}>
      <Videos searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Videos({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access } = await studentContext("/app/videos");
  const sp = await searchParams;
  const { videos, playlists, lastPlayed } = await getVideosFor(user.id, access.plan.slug, access.limit("videos"));
  const states = await getStates();
  const q = one(sp.q)?.toLowerCase();
  const topic = one(sp.topic);
  const st = one(sp.state);
  const source = one(sp.source);
  const list = videos.filter((v) => (!q || v.title.toLowerCase().includes(q)) && (!topic || v.topic === topic) && (!st || v.states.includes(st)) && (!source || v.source === source));
  const last = videos.find((v) => v.id === lastPlayed && !v.locked);
  const filtering = q || topic || st || source;
  const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";

  return (
    <>
      <PageHeader title="Videos" description="Our explainers plus the best counselling videos from other channels." />
      {access.limit("videos") !== "all" && (
        <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm">You can watch the free videos. <Link href="/app/plan?highlight=companion" className="font-medium text-brand">Companion unlocks every video and playlist.</Link></p>
      )}
      {last && !filtering && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Continue watching</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><VideoCard v={last} /></div>
        </section>
      )}
      {!filtering && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Playlists</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {playlists.map((p) => (
              <Link key={p.id} href={`/app/videos/playlist/${p.id}`} className="group flex flex-col gap-2">
                <Cover hue={p.hue} title="" sub="" image={p.thumbnail} className="aspect-video p-0">
                  <span className="absolute inset-y-0 right-0 flex w-2/5 flex-col items-center justify-center gap-1 bg-fg/70 text-surface">
                    <ListVideo className="size-5" />
                    <span className="text-sm font-semibold">{p.videoIds.length}</span>
                  </span>
                  {p.locked && <span className="absolute top-2 left-2 grid size-7 place-items-center rounded-full bg-surface/90 text-fg"><Lock className="size-3.5" /></span>}
                </Cover>
                <span className="text-sm font-medium group-hover:text-brand">{p.title}</span>
                <span className="text-xs text-muted-foreground">{p.source === "curated" ? `Curated · ${p.channel}` : "Ours"}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <form className="flex flex-wrap gap-2" action="/app/videos">
        <input name="q" defaultValue={one(sp.q) ?? ""} placeholder="Search videos" className="h-9 min-w-56 flex-1 rounded-xl border border-border-strong bg-surface px-3 text-sm" aria-label="Search videos" />
        <select name="topic" defaultValue={topic ?? ""} className={sel} aria-label="Topic"><option value="">All topics</option>{VIDEO_TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
        <select name="state" defaultValue={st ?? ""} className={sel} aria-label="State"><option value="">All states</option>{states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select>
        <select name="source" defaultValue={source ?? ""} className={sel} aria-label="Source"><option value="">Ours + curated</option><option value="ours">Ours</option><option value="curated">Curated</option></select>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>
      {list.length === 0 ? (
        <EmptyState icon={<PlaySquare />} title="No videos match" action={{ label: "Clear filters", href: "/app/videos" }} />
      ) : (
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{list.map((v) => <VideoCard key={v.id} v={v} />)}</div>
      )}
    </>
  );
}
