import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ContentTable } from "@/components/admin/content-table";
import { History } from "@/components/admin/history";
import { PlaylistEditor, ResyncButton, VideoEditor } from "@/components/admin/video-editor";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { staffContext } from "@/lib/auth/context";
import { getStates } from "@/lib/data/catalog";
import { getImageLibrary, listVideos } from "@/lib/data/content";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Videos & playlists" };

export default function Page(props: PageProps<"/admin/videos">) {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <Videos searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Videos({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await staffContext();
  const sp = await searchParams;
  const [{ videos, playlists }, states, library] = await Promise.all([listVideos(), getStates(), getImageLibrary()]);
  const stateOpts = states.map((s) => ({ value: s.code, label: s.name }));
  if (typeof sp.edit === "string") {
    const v = sp.edit === "new" ? null : videos.find((x) => x.id === sp.edit);
    if (sp.edit !== "new" && !v) notFound();
    return (
      <>
        <PageHeader crumb={{ label: "Videos", href: "/admin/videos" }} title={v ? "Edit video" : "Add a video"} />
        <VideoEditor key={sp.edit} library={library} states={stateOpts} initial={v ? { ...v, url: v.youtubeId ? `https://www.youtube.com/watch?v=${v.youtubeId}` : "" } : { url: "", title: "", channel: "NEET Companion", source: "ours", durationSec: 600, topic: "Counselling process", states: [], free: false, plans: ["companion"], notes: "", status: "ok", hue: 200, thumbnail: null }} />
        {v && <History entity="Video" entityId={v.id} />}
      </>
    );
  }
  if (typeof sp.playlist === "string") {
    const p = sp.playlist === "new" ? null : playlists.find((x) => x.id === sp.playlist);
    if (sp.playlist !== "new" && !p) notFound();
    return (
      <>
        <PageHeader crumb={{ label: "Playlists", href: "/admin/videos?tab=playlists" }} title={p ? "Edit playlist" : "New playlist"} />
        <PlaylistEditor key={sp.playlist} library={videos.map((v) => ({ id: v.id, title: v.title }))} initial={p ?? { title: "", videoIds: [], source: "ours", channel: "NEET Companion", plans: ["companion"], hue: 280 }} />
        {p && <History entity="Playlist" entityId={p.id} />}
      </>
    );
  }
  const tab = sp.tab === "playlists" ? "playlists" : "videos";
  return (
    <>
      <PageHeader
        title="Videos & playlists"
        description="YouTube videos we link to. A weekly check flags videos that were removed or made private."
        actions={<><ResyncButton /><Link href={tab === "videos" ? "/admin/videos?edit=new" : "/admin/videos?playlist=new"} className={buttonVariants()}>{tab === "videos" ? "+ Add video" : "+ New playlist"}</Link></>}
      />
      <nav className="flex gap-1 border-b border-border">
        {(["videos", "playlists"] as const).map((t) => <Link key={t} href={`/admin/videos?tab=${t}`} className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium capitalize", tab === t ? "border-brand text-brand" : "border-transparent text-muted-foreground")}>{t} ({t === "videos" ? videos.length : playlists.length})</Link>)}
      </nav>
      {tab === "videos" ? (
        <ContentTable base="/admin/videos" csvName="videos" colNames={["Source", "Channel", "Topic", "Plans", "Plays"]} rows={videos.map((v) => ({ id: v.id, title: v.title, status: v.status, image: v.thumbnail, cols: { Source: v.source === "ours" ? "Ours" : "Curated", Channel: v.channel, Topic: v.topic, Plans: v.free ? "Free" : v.plans.join(", "), Plays: formatNumber(v.plays) } }))} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {playlists.map((p) => (
            <Link key={p.id} href={`/admin/videos?playlist=${p.id}`} className="rounded-2xl border border-border bg-surface p-4 shadow-card hover:border-brand">
              <span className="font-semibold">{p.title}</span>
              <span className="block text-sm text-muted-foreground">{p.videoIds.length} videos · {p.channel} · {p.plans.join(", ")}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
