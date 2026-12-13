"use client";

import Image from "next/image";
import { CheckCircle2, Circle, PlayCircle, VideoOff } from "lucide-react";
import { useEffect, useRef } from "react";

import { videoPlayAction } from "@/lib/actions/student";

type YTPlayer = { destroy(): void };
type YTNamespace = { Player: new (el: HTMLElement, o: { videoId: string; playerVars?: Record<string, number>; events?: { onStateChange?: (e: { data: number }) => void } }) => YTPlayer };
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

function loadYT(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
    if (!document.querySelector("script[data-yt]")) {
      const s = Object.assign(document.createElement("script"), { src: "https://www.youtube.com/iframe_api" });
      s.dataset.yt = "1";
      document.head.append(s);
    }
  });
}

/**
 * S10 player: always embedded from YouTube, never re-hosted. `onEnded` drives playlist auto-advance.
 * Demo videos without a YouTube id show a placeholder frame.
 */
export function VideoPlayer({ id, youtubeId, unavailable, title, poster, autoplay, onEnded }: { id: string; youtubeId: string | null; unavailable: boolean; title: string; poster?: string | null; autoplay?: boolean; onEnded?: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const ended = useRef(onEnded);
  useEffect(() => { ended.current = onEnded; }, [onEnded]);
  useEffect(() => {
    void videoPlayAction(id);
    if (!youtubeId || unavailable || !el.current) return;
    let player: YTPlayer | null = null;
    let cancelled = false;
    const host = document.createElement("div");
    el.current.replaceChildren(host);
    void loadYT().then((YT) => {
      if (cancelled) return;
      player = new YT.Player(host, { videoId: youtubeId, playerVars: { autoplay: autoplay ? 1 : 0, rel: 0, modestbranding: 1 }, events: { onStateChange: (e) => e.data === 0 && ended.current?.() } });
    });
    return () => { cancelled = true; player?.destroy(); };
  }, [id, youtubeId, unavailable, autoplay]);

  if (unavailable)
    return (
      <div className="grid aspect-video place-items-center rounded-2xl bg-surface-2 text-center">
        <span className="flex flex-col items-center gap-2 text-muted-foreground"><VideoOff className="size-8" /> This video is no longer available on YouTube.</span>
      </div>
    );
  if (!youtubeId)
    return (
      <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl bg-fg/90 text-center text-surface">
        {poster && (
          <>
            <Image src={poster} alt="" fill sizes="(min-width: 1280px) 900px, 100vw" className="object-cover" />
            <span className="absolute inset-0 bg-fg/65" aria-hidden />
          </>
        )}
        <span className="relative flex max-w-sm flex-col items-center gap-2 px-6">
          <PlayCircle className="size-12 opacity-80" />
          <span className="font-medium">{title}</span>
          <span className="text-sm opacity-70">Demo player: this sample video has no YouTube link. Real videos are embedded from YouTube.</span>
          {onEnded && <button type="button" onClick={onEnded} className="mt-2 rounded-lg bg-surface/15 px-3 py-1.5 text-sm hover:bg-surface/25">Simulate end → next video</button>}
        </span>
      </div>
    );
  return <div ref={el} className="aspect-video overflow-hidden rounded-2xl bg-fg [&>iframe]:size-full [&>div]:size-full" />;
}

export function WatchedIcon({ on }: { on: boolean }) {
  return on ? <CheckCircle2 className="size-4 text-success" aria-label="Watched" /> : <Circle className="size-4 text-subtle" aria-hidden />;
}
