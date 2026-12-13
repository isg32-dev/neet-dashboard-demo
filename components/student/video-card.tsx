import { Lock, PlayCircle } from "lucide-react";
import Link from "next/link";

import type { VideoView } from "@/lib/data/content";
import { Cover } from "./cover";
import { WatchedIcon } from "./video-player";

export const duration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function VideoCard({ v }: { v: VideoView }) {
  return (
    <Link href={`/app/videos/${v.id}`} className="group flex flex-col gap-2">
      <Cover hue={v.hue} title="" sub="" image={v.thumbnail} className="aspect-video p-0">
        {v.thumbnail ? (
          <span className="absolute inset-0 m-auto grid size-11 place-items-center rounded-full bg-surface/85 text-fg shadow-card transition group-hover:scale-110"><PlayCircle className="size-6" /></span>
        ) : (
          <PlayCircle className="absolute inset-0 m-auto size-10 opacity-70 transition group-hover:scale-110" />
        )}
        <span className="absolute right-2 bottom-2 rounded bg-fg/80 px-1.5 py-0.5 text-[11px] font-medium text-surface tabular-nums">{duration(v.durationSec)}</span>
        {v.locked && <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-surface/90 text-fg"><Lock className="size-3.5" /></span>}
        {v.status === "unavailable" && <span className="absolute top-2 left-2 rounded bg-danger px-1.5 py-0.5 text-[10px] font-bold text-white">UNAVAILABLE</span>}
      </Cover>
      <span className="flex items-start gap-1.5">
        <span className="mt-0.5 shrink-0"><WatchedIcon on={v.watched} /></span>
        <span className="line-clamp-2 text-sm font-medium group-hover:text-brand">{v.title}</span>
      </span>
      <span className="text-xs text-muted-foreground">{v.source === "curated" ? `Curated · ${v.channel}` : "Ours"} · {v.topic}{v.free && " · Free"}</span>
    </Link>
  );
}
