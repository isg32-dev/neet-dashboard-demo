import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LockCard } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { PlaylistPlayer } from "@/components/student/playlist-player";
import { studentContext } from "@/lib/auth/context";
import { getVideosFor } from "@/lib/data/content";

export const metadata: Metadata = { title: "Playlist" };

export default function Page(props: PageProps<"/app/videos/playlist/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Playlist params={props.params} />
    </Suspense>
  );
}

async function Playlist({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, access } = await studentContext(`/app/videos/playlist/${id}`);
  const { videos, playlists } = await getVideosFor(user.id, access.plan.slug, access.limit("videos"));
  const p = playlists.find((x) => x.id === id);
  if (!p) notFound();
  const items = p.videoIds.map((vid) => videos.find((v) => v.id === vid)).filter((v) => !!v);
  return (
    <>
      <PageHeader crumb={{ label: "Videos", href: "/app/videos" }} title={p.title} description={`${items.length} videos · ${p.source === "curated" ? `Curated · ${p.channel}` : "Ours"}`} />
      {p.locked && items.every((v) => v.locked) ? (
        <LockCard feature="This playlist" includedIn={["companion"]} benefits={["Every video and playlist", "Webinars with counsellors", "Ebooks for every state"]} />
      ) : (
        <PlaylistPlayer videos={items} />
      )}
    </>
  );
}
