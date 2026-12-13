"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Cover } from "@/components/student/cover";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PlanSlug } from "@/lib/access/features";
import { saveEbookAction } from "@/lib/actions/admin";
import { type ContentStatus, type Course, EBOOK_TOPICS } from "@/lib/data/types";
import { Check, EditorFooter, Field, Pills, PLAN_OPTIONS, sel } from "./fields";
import { type LibraryImage, ThumbPicker } from "./thumb-picker";
import { useRun } from "./use-run";

export type EbookDraft = { id?: string; title: string; description: string; topic: (typeof EBOOK_TOPICS)[number]; states: string[]; course: Course | "both"; plans: PlanSlug[]; freeSample: boolean; allowDownload: boolean; pinned: boolean; pages: number; versionNote: string; status: ContentStatus; hue: number; thumbnail: string | null };

/** A14 editor. The PDF upload is simulated in demo mode (the reader shows the sample PDF). */
export function EbookEditor({ initial, states, library }: { initial: EbookDraft; states: { value: string; label: string }[]; library: LibraryImage[] }) {
  const router = useRouter();
  const [e, setE] = useState(initial);
  const [replaced, setReplaced] = useState<string | null>(null);
  const [pending, run] = useRun();
  const set = (p: Partial<EbookDraft>) => setE({ ...e, ...p });
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
        <Card className="gap-4 p-5">
          <Field label="Title"><Input value={e.title} onChange={(x) => set({ title: x.target.value })} placeholder="e.g. Maharashtra State Quota Guide 2027" /></Field>
          <Field label="Description"><Textarea value={e.description} onChange={(x) => set({ description: x.target.value })} placeholder="What students will find inside" /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Topic"><select value={e.topic} onChange={(x) => set({ topic: x.target.value as EbookDraft["topic"] })} className={sel}>{EBOOK_TOPICS.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Course"><select value={e.course} onChange={(x) => set({ course: x.target.value as EbookDraft["course"] })} className={sel}><option value="both">MBBS + BDS</option><option>MBBS</option><option>BDS</option></select></Field>
            <Field label="Status"><select value={e.status} onChange={(x) => set({ status: x.target.value as ContentStatus })} className={sel}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></Field>
          </div>
          <Field label="PDF" hint={e.id ? "Replacing keeps the same link and shows the Updated badge again." : "Demo: the file isn't stored; readers see the sample PDF."}>
            <input type="file" accept="application/pdf" className="text-sm" onChange={(x) => setReplaced(x.target.files?.[0]?.name ?? null)} />
          </Field>
          <Field label="Cover image"><ThumbPicker value={e.thumbnail} onChange={(thumbnail) => set({ thumbnail })} library={library} shape="tall" /></Field>
          <Field label="Version note"><Input value={e.versionNote} onChange={(x) => set({ versionNote: x.target.value })} placeholder="e.g. Updated with 2026 fees" /></Field>
          <Field label="State tags"><Pills options={states} value={e.states} onChange={(v) => set({ states: v })} /></Field>
          <Field label="Visible to plans"><Pills options={PLAN_OPTIONS} value={e.plans} onChange={(v) => set({ plans: v })} /></Field>
          <div className="flex flex-wrap gap-5">
            <Check label="Free sample (everyone can read)" checked={e.freeSample} onChange={(v) => set({ freeSample: v })} />
            <Check label="Allow download" checked={e.allowDownload} onChange={(v) => set({ allowDownload: v })} />
            <Check label="Pinned" checked={e.pinned} onChange={(v) => set({ pinned: v })} />
          </div>
        </Card>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Cover preview</span>
          <Cover hue={e.hue} title={e.title || "Title"} sub={e.topic} image={e.thumbnail} sizes="220px" className="aspect-[3/4] w-full" />
          {!e.thumbnail && <input type="range" min={0} max={359} value={e.hue} onChange={(x) => set({ hue: Number(x.target.value) })} aria-label="Cover colour" />}
        </div>
      </div>
      <EditorFooter>
        <Button variant="outline" onClick={() => router.push("/admin/ebooks")}>Cancel</Button>
        <Button disabled={pending} onClick={() => run(() => saveEbookAction({ ...e, replacedFile: !!replaced }), () => router.push("/admin/ebooks"))}>Save</Button>
      </EditorFooter>
    </div>
  );
}
