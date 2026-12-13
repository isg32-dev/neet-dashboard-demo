"use client";

import { Download, Expand, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ebookEventAction } from "@/lib/actions/student";

/** S9 reader: the browser's PDF viewer in a frame, with page, zoom and full-screen controls. */
export function EbookReader({ id, url, pages, allowDownload, title }: { id: string; url: string; pages: number; allowDownload: boolean; title: string }) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void ebookEventAction(id, "open");
  }, [id]);
  const src = `${url}#page=${page}&zoom=${zoom}&toolbar=0`;
  return (
    <div ref={box} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
        <span className="text-sm tabular-nums">Page {page} / {pages}</span>
        <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        <span className="mx-2 h-5 w-px bg-border" />
        <Button size="sm" variant="ghost" aria-label="Zoom out" onClick={() => setZoom(Math.max(50, zoom - 25))}><Minus /></Button>
        <span className="w-12 text-center text-sm tabular-nums">{zoom}%</span>
        <Button size="sm" variant="ghost" aria-label="Zoom in" onClick={() => setZoom(Math.min(300, zoom + 25))}><Plus /></Button>
        <span className="ml-auto flex gap-2">
          <Button size="sm" variant="outline" onClick={() => void box.current?.requestFullscreen?.()}><Expand /> Full screen</Button>
          {allowDownload && (
            <a href={url} download={`${title}.pdf`} onClick={() => void ebookEventAction(id, "download")}>
              <Button size="sm"><Download /> Download</Button>
            </a>
          )}
        </span>
      </div>
      <iframe key={src} src={src} title={title} className="h-[75vh] w-full bg-surface-2" />
    </div>
  );
}
