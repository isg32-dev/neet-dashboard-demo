"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PlanSlug } from "@/lib/access/features";
import { saveWebinarAction } from "@/lib/actions/admin";
import type { ContentStatus } from "@/lib/data/types";
import { Check, EditorFooter, Field, fromLocalIst, Pills, PLAN_OPTIONS, sel, toLocalIst } from "./fields";
import { type LibraryImage, ThumbPicker } from "./thumb-picker";
import { useRun } from "./use-run";

export type WebinarDraft = { id?: string; title: string; description: string; topic: string; speaker: { name: string; bio: string }; startsAt: string; durationMin: number; joinUrl: string; recordingYoutubeId: string | null; hasRecording: boolean; slides: boolean; plans: PlanSlug[]; status: ContentStatus; thumbnail: string | null };

/** A16 editor. Adding a recording URL after it ends makes it a replay. */
export function WebinarEditor({ initial, ended, library }: { initial: WebinarDraft; ended: boolean; library: LibraryImage[] }) {
  const router = useRouter();
  const [w, setW] = useState(initial);
  const [rec, setRec] = useState(initial.recordingYoutubeId ? `https://youtu.be/${initial.recordingYoutubeId}` : "");
  const [pending, run] = useRun();
  const set = (p: Partial<WebinarDraft>) => setW({ ...w, ...p });
  const back = () => router.push("/admin/webinars");
  const save = () => {
    const id = rec.match(/(?:v=|youtu\.be\/|live\/|embed\/)([\w-]{11})/)?.[1] ?? (/^[\w-]{11}$/.test(rec.trim()) ? rec.trim() : null);
    run(() => saveWebinarAction({ ...w, recordingYoutubeId: id, hasRecording: !!id || (w.hasRecording && !rec) }), back);
  };
  return (
    <div className="flex flex-col gap-5">
      {ended && !w.hasRecording && !rec && <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn-fg">This webinar has ended. Add the recording link so students can watch the replay.</p>}
      <Card className="gap-4 p-5">
        <Field label="Title"><Input value={w.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Choice filling Q&A: MCC Round 1" /></Field>
        <Field label="Description"><Textarea value={w.description} onChange={(e) => set({ description: e.target.value })} placeholder="What we’ll cover" /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Topic"><Input value={w.topic} onChange={(e) => set({ topic: e.target.value })} placeholder="e.g. Choice filling" /></Field>
          <Field label="Starts (IST)"><Input type="datetime-local" value={toLocalIst(w.startsAt)} onChange={(e) => set({ startsAt: fromLocalIst(e.target.value) ?? w.startsAt })} /></Field>
          <Field label="Duration (minutes)"><Input inputMode="numeric" value={w.durationMin} onChange={(e) => set({ durationMin: Number(e.target.value.replace(/\D/g, "")) || 0 })} placeholder="60" /></Field>
          <Field label="Speaker name"><Input value={w.speaker.name} onChange={(e) => set({ speaker: { ...w.speaker, name: e.target.value } })} placeholder="e.g. Dr. A. Mehta" /></Field>
          <Field label="Speaker bio" className="sm:col-span-2"><Input value={w.speaker.bio} onChange={(e) => set({ speaker: { ...w.speaker, bio: e.target.value } })} placeholder="e.g. Counsellor, 8 years of NEET guidance" /></Field>
          <Field label="Join link" className="sm:col-span-2"><Input value={w.joinUrl} onChange={(e) => set({ joinUrl: e.target.value })} placeholder="Zoom / Meet / YouTube Live URL" /></Field>
          <Field label="Status"><select value={w.status} onChange={(e) => set({ status: e.target.value as ContentStatus })} className={sel}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></Field>
          <Field label="Recording (YouTube, after it ends)" className="sm:col-span-2"><Input value={rec} onChange={(e) => setRec(e.target.value)} placeholder="https://youtu.be/…" /></Field>
        </div>
        <Field label="Thumbnail"><ThumbPicker value={w.thumbnail} onChange={(thumbnail) => set({ thumbnail })} library={library} shape="wide" /></Field>
        <Field label="Visible to plans"><Pills options={PLAN_OPTIONS} value={w.plans} onChange={(x) => set({ plans: x })} /></Field>
        <Check label="Slides PDF attached (demo: sample PDF)" checked={w.slides} onChange={(x) => set({ slides: x })} />
      </Card>
      <EditorFooter>
        <Button variant="outline" onClick={back}>Cancel</Button>
        <Button disabled={pending} onClick={save}>Save</Button>
      </EditorFooter>
    </div>
  );
}
