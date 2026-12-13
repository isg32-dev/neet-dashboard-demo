"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PlanSlug } from "@/lib/access/features";
import { deleteVideoAction, resyncVideosAction, savePlaylistAction, saveVideoAction } from "@/lib/actions/admin";
import { VIDEO_TOPICS } from "@/lib/data/types";
import { Check, EditorFooter, Field, Pills, PLAN_OPTIONS, sel } from "./fields";
import { type LibraryImage, ThumbPicker } from "./thumb-picker";
import { useRun } from "./use-run";

export type VideoDraft = { id?: string; url: string; title: string; channel: string; source: "ours" | "curated"; durationSec: number; topic: (typeof VIDEO_TOPICS)[number]; states: string[]; free: boolean; plans: PlanSlug[]; notes: string; status: "ok" | "unavailable"; hue: number; thumbnail: string | null };

/** A15 video editor. Real: the URL fetches title/duration/channel from the YouTube Data API; demo: typed in. */
export function VideoEditor({ initial, states, library }: { initial: VideoDraft; states: { value: string; label: string }[]; library: LibraryImage[] }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [pending, run] = useRun();
  const set = (p: Partial<VideoDraft>) => setV({ ...v, ...p });
  const back = () => router.push("/admin/videos");
  return (
    <div className="flex flex-col gap-5">
      <Card className="gap-4 p-5">
        <Field label="YouTube URL" hint="Leave empty for a placeholder card (demo). Paste a watch, youtu.be or Shorts link."><Input value={v.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title"><Input value={v.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. MCC choice filling, step by step" /></Field>
          <Field label="Channel"><Input value={v.channel} onChange={(e) => set({ channel: e.target.value })} placeholder="e.g. NEET Companion" /></Field>
          <Field label="Source"><select value={v.source} onChange={(e) => set({ source: e.target.value as VideoDraft["source"] })} className={sel}><option value="ours">Ours</option><option value="curated">Curated</option></select></Field>
          <Field label="Topic"><select value={v.topic} onChange={(e) => set({ topic: e.target.value as VideoDraft["topic"] })} className={sel}>{VIDEO_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Duration (minutes)"><Input inputMode="numeric" value={Math.round(v.durationSec / 60)} onChange={(e) => set({ durationSec: (Number(e.target.value.replace(/\D/g, "")) || 0) * 60 })} placeholder="12" /></Field>
        </div>
        <Field label="Thumbnail"><ThumbPicker value={v.thumbnail} onChange={(thumbnail) => set({ thumbnail })} library={library} shape="wide" youtube={!!v.url.trim()} /></Field>
        <Field label="Our notes"><Textarea value={v.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="What to watch for, timestamps…" /></Field>
        <Field label="State tags"><Pills options={states} value={v.states} onChange={(x) => set({ states: x })} /></Field>
        <Field label="Visible to plans"><Pills options={PLAN_OPTIONS} value={v.plans} onChange={(x) => set({ plans: x })} /></Field>
        <Check label="Free for everyone" checked={v.free} onChange={(x) => set({ free: x })} />
      </Card>
      <EditorFooter>
        {v.id && <Button variant="ghost" className="mr-auto text-danger" disabled={pending} onClick={() => confirm("Delete this video? It is removed from playlists too.") && run(() => deleteVideoAction(v.id!), back)}>Delete</Button>}
        <Button variant="outline" onClick={back}>Cancel</Button>
        <Button disabled={pending} onClick={() => run(() => saveVideoAction(v), back)}>Save</Button>
      </EditorFooter>
    </div>
  );
}

export type PlaylistDraft = { id?: string; title: string; videoIds: string[]; source: "ours" | "curated"; channel: string; plans: PlanSlug[]; hue: number };

/** A15 custom playlist: pick library videos and order them. */
export function PlaylistEditor({ initial, library }: { initial: PlaylistDraft; library: { id: string; title: string }[] }) {
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [pick, setPick] = useState("");
  const [pending, run] = useRun();
  const title = (id: string) => library.find((x) => x.id === id)?.title ?? id;
  const move = (i: number, d: number) => { const n = p.videoIds.slice(); const [x] = n.splice(i, 1); n.splice(i + d, 0, x!); setP({ ...p, videoIds: n }); };
  return (
    <div className="flex flex-col gap-5">
      <Card className="gap-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title"><Input value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} placeholder="e.g. State counselling basics" /></Field>
          <Field label="Channel"><Input value={p.channel} onChange={(e) => setP({ ...p, channel: e.target.value })} placeholder="NEET Companion" /></Field>
        </div>
        <Field label="Visible to plans"><Pills options={PLAN_OPTIONS} value={p.plans} onChange={(x) => setP({ ...p, plans: x })} /></Field>
        <Field label={`Videos (${p.videoIds.length})`}>
          <ol className="flex flex-col gap-1">
            {p.videoIds.map((id, i) => (
              <li key={id} className="flex items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-sm">
                <span className="w-5 text-muted-foreground tabular-nums">{i + 1}</span><span className="flex-1 truncate">{title(id)}</span>
                <Button size="sm" variant="ghost" aria-label="Up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
                <Button size="sm" variant="ghost" aria-label="Down" disabled={i === p.videoIds.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
                <Button size="sm" variant="ghost" aria-label="Remove" onClick={() => setP({ ...p, videoIds: p.videoIds.filter((x) => x !== id) })}><X /></Button>
              </li>
            ))}
          </ol>
          <div className="flex gap-2">
            <select value={pick} onChange={(e) => setPick(e.target.value)} className={sel} aria-label="Add a video"><option value="">Add a video from the library…</option>{library.filter((v) => !p.videoIds.includes(v.id)).map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}</select>
            <Button variant="outline" disabled={!pick} onClick={() => { setP({ ...p, videoIds: [...p.videoIds, pick] }); setPick(""); }}>Add</Button>
          </div>
        </Field>
      </Card>
      <EditorFooter>
        <Button variant="outline" onClick={() => router.push("/admin/videos?tab=playlists")}>Cancel</Button>
        <Button disabled={pending} onClick={() => run(() => savePlaylistAction(p), () => router.push("/admin/videos?tab=playlists"))}>Save</Button>
      </EditorFooter>
    </div>
  );
}

export function ResyncButton() {
  const [pending, run] = useRun();
  return <Button variant="outline" disabled={pending} onClick={() => run(() => resyncVideosAction())}>{pending ? "Checking…" : "Re-sync from YouTube"}</Button>;
}
