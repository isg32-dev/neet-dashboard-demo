"use client";

import { ChevronDown, FileText, Pin, Share2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { readAnnouncementAction } from "@/lib/actions/student";
import { cn } from "@/lib/utils";

export type AnnCard = { id: string; title: string; summary: string; body: string; date: string; tags: string[]; category: string; officialUrl: string | null; attachments: { name: string; url: string }[]; pinned: boolean; read: boolean };

/** S8 card: Read more expands in place and marks it read. `focus` = deep link (?id=): open, scroll, highlight. */
export function AnnouncementCard({ a, focus }: { a: AnnCard; focus?: boolean }) {
  const [open, setOpen] = useState(!!focus);
  const [read, setRead] = useState(a.read);
  const [, start] = useTransition();
  const ref = useRef<HTMLElement>(null);
  const markRead = () => {
    if (read) return;
    setRead(true);
    start(() => readAnnouncementAction(a.id));
  };
  useEffect(() => {
    if (!focus) return;
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (!a.read) start(() => readAnnouncementAction(a.id));
  }, [focus, a.id, a.read]);

  return (
    <article ref={ref} id={`a-${a.id}`} className={cn("flex flex-col gap-2 rounded-2xl border bg-surface p-4 shadow-card transition", focus ? "border-brand ring-4 ring-brand/15" : "border-border")}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {!read && <span className="size-2 rounded-full bg-brand" aria-label="Unread" />}
        {a.pinned && <span className="flex items-center gap-1 font-medium text-warn-fg"><Pin className="size-3" /> Pinned</span>}
        {a.tags.map((t) => <span key={t} className="rounded-full bg-brand-soft px-2 py-0.5 font-medium text-brand">{t}</span>)}
        <span className="rounded-full bg-surface-2 px-2 py-0.5">{a.category}</span>
        <span className="ml-auto text-muted-foreground">{a.date}</span>
      </div>
      <h3 className={cn("text-base", read ? "font-medium" : "font-semibold")}>{a.title}</h3>
      <p className={cn("text-sm text-muted-foreground", !open && "line-clamp-2")}>{a.summary}</p>
      {open && <div className="text-sm leading-relaxed whitespace-pre-line">{a.body}</div>}
      {open && a.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {a.attachments.map((f) => <a key={f.name} href={f.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-sm hover:bg-surface-2"><FileText className="size-4 text-danger" /> {f.name}</a>)}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
        <button type="button" onClick={() => { setOpen(!open); markRead(); }} className="flex items-center gap-1 font-medium text-brand">
          {open ? "Show less" : "Read more"} <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
        </button>
        {a.officialUrl && <a href={a.officialUrl} target="_blank" rel="noreferrer" onClick={markRead} className="font-medium text-brand hover:underline">Official link ↗</a>}
        <button type="button" className="ml-auto flex items-center gap-1 text-muted-foreground hover:text-fg" onClick={() => { void navigator.clipboard?.writeText(`${location.origin}/app/announcements?id=${a.id}`); toast.success("Link copied"); }}>
          <Share2 className="size-3.5" /> Share
        </button>
      </div>
    </article>
  );
}

export function MarkAllRead({ disabled }: { disabled: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={disabled || pending} onClick={() => start(async () => { await readAnnouncementAction("all"); toast.success("All marked as read"); })} className="text-sm font-medium text-brand disabled:text-muted-foreground">
      Mark all read
    </button>
  );
}
