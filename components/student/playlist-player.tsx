"use client";

import { Lock } from "lucide-react";
import { useState } from "react";

import type { VideoView } from "@/lib/data/content";
import { cn } from "@/lib/utils";
import { duration } from "./video-card";
import { VideoPlayer, WatchedIcon } from "./video-player";
import { WatchedButton } from "./watched-button";

/** S10 playlist: player + ordered list; the next video starts when one ends. */
export function PlaylistPlayer({ videos }: { videos: VideoView[] }) {
  const playable = videos.filter((v) => !v.locked);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const cur = playable[i];
  const next = () => {
    if (i + 1 < playable.length) {
      setAuto(true);
      setI(i + 1);
    }
  };
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-3">
        {cur ? (
          <>
            <VideoPlayer key={cur.id} id={cur.id} youtubeId={cur.youtubeId} unavailable={cur.status === "unavailable"} title={cur.title} poster={cur.thumbnail} autoplay={auto} onEnded={next} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{cur.title}</h2>
              <WatchedButton key={cur.id} id={cur.id} on={cur.watched} />
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">No playable videos.</p>
        )}
      </div>
      <ol className="flex max-h-[70vh] flex-col overflow-y-auto rounded-2xl border border-border bg-surface">
        {videos.map((v, n) => {
          const idx = playable.indexOf(v);
          return (
            <li key={v.id}>
              <button
                type="button"
                disabled={v.locked}
                onClick={() => { setAuto(true); setI(idx); }}
                className={cn("flex w-full items-center gap-3 border-b border-border px-3 py-2.5 text-left text-sm last:border-0 hover:bg-surface-2 disabled:opacity-60", cur?.id === v.id && "bg-brand-soft")}
              >
                <span className="w-5 text-xs text-subtle tabular-nums">{n + 1}</span>
                {v.locked ? <Lock className="size-4 text-subtle" /> : <WatchedIcon on={v.watched} />}
                <span className="line-clamp-2 flex-1">{v.title}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{duration(v.durationSec)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
