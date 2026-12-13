"use client";

import { FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PlanSlug } from "@/lib/access/features";
import { archiveAnnouncementsAction, saveAnnouncementAction } from "@/lib/actions/admin";
import { ANNOUNCEMENT_CATEGORY_LABEL, type AnnouncementCategory, type ContentStatus } from "@/lib/data/types";
import { Check, EditorFooter, Field, fromLocalIst, Pills, PLAN_OPTIONS, sel, toLocalIst } from "./fields";
import { useRun } from "./use-run";

export type AnnDraft = { id?: string; title: string; summary: string; body: string; category: AnnouncementCategory; officialUrl: string | null; attachments: { name: string; url: string }[]; counsellings: string[]; plans: PlanSlug[]; pinned: boolean; status: ContentStatus; publishAt: string | null; notified: boolean };

/** A12 editor: form left, live preview right, sticky Save draft / Publish / Schedule / Archive. */
export function AnnouncementEditor({ initial, counsellings }: { initial: AnnDraft; counsellings: { value: string; label: string }[] }) {
  const router = useRouter();
  const [a, setA] = useState(initial);
  const [notify, setNotify] = useState(!initial.notified);
  const [pending, run] = useRun();
  const set = (p: Partial<AnnDraft>) => setA({ ...a, ...p });
  const save = (status: ContentStatus) =>
    run(() => saveAnnouncementAction({ ...a, status, notify: notify || false, publishAt: status === "scheduled" ? a.publishAt : null }), (r) => router.push(r.id && !a.id ? `/admin/announcements?edit=${r.id}` : "/admin/announcements"));
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <Card className="gap-4 p-5">
          <Field label="Title"><Input value={a.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. MCC Round 2 choice filling is open" /></Field>
          <Field label="Summary" hint={`${a.summary.length}/200 · shown on cards`}><Textarea value={a.summary} maxLength={200} onChange={(e) => set({ summary: e.target.value })} placeholder="Two lines students see before Read more" /></Field>
          <Field label="Full text"><Textarea value={a.body} onChange={(e) => set({ body: e.target.value })} className="min-h-40" placeholder="Summarise the official notice. Blank lines start a new paragraph." /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category"><select value={a.category} onChange={(e) => set({ category: e.target.value as AnnouncementCategory })} className={sel}>{Object.entries(ANNOUNCEMENT_CATEGORY_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
            <Field label="Official link"><Input value={a.officialUrl ?? ""} onChange={(e) => set({ officialUrl: e.target.value || null })} placeholder="https://mcc.nic.in/…" /></Field>
          </div>
          <Field label="Attachment (PDF)" hint="Demo: the file isn't stored; students get the sample PDF.">
            <input type="file" accept="application/pdf" className="text-sm" onChange={(e) => { const f = e.target.files?.[0]; if (f) set({ attachments: [...a.attachments, { name: f.name, url: "/mock/sample-ebook.pdf" }] }); }} />
            {a.attachments.map((f, i) => <span key={i} className="flex items-center gap-2 text-sm"><FileText className="size-4 text-danger" /> {f.name} <button type="button" className="text-xs text-danger" onClick={() => set({ attachments: a.attachments.filter((_, j) => j !== i) })}>Remove</button></span>)}
          </Field>
          <Field label="Counsellings / states"><Pills options={counsellings} value={a.counsellings} onChange={(v) => set({ counsellings: v })} /></Field>
          <Field label="Visible to plans"><Pills options={PLAN_OPTIONS} value={a.plans} onChange={(v) => set({ plans: v })} /></Field>
          <div className="flex flex-wrap gap-5">
            <Check label="Pinned" checked={a.pinned} onChange={(v) => set({ pinned: v })} />
            <Check label={a.notified ? "Re-notify students" : "Notify students on publish"} checked={notify} onChange={setNotify} />
          </div>
          <Field label="Schedule for (optional)"><Input type="datetime-local" value={toLocalIst(a.publishAt)} onChange={(e) => set({ publishAt: fromLocalIst(e.target.value) })} className="max-w-60" /></Field>
        </Card>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Live preview (student view)</span>
          <article className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4 shadow-card">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {a.pinned && <span className="font-medium text-warn-fg">Pinned</span>}
              {a.counsellings.map((c) => <span key={c} className="rounded-full bg-brand-soft px-2 py-0.5 font-medium text-brand">{counsellings.find((x) => x.value === c)?.label}</span>)}
              <span className="rounded-full bg-surface-2 px-2 py-0.5">{ANNOUNCEMENT_CATEGORY_LABEL[a.category]}</span>
            </div>
            <h3 className="font-semibold">{a.title || "Title"}</h3>
            <p className="text-sm text-muted-foreground">{a.summary || "Summary"}</p>
            <div className="text-sm whitespace-pre-line">{a.body}</div>
            {a.officialUrl && <span className="text-sm font-medium text-brand">Official link ↗</span>}
          </article>
        </div>
      </div>
      <EditorFooter>
        {a.id && a.status !== "archived" && <Button variant="ghost" className="mr-auto text-danger" disabled={pending} onClick={() => run(() => archiveAnnouncementsAction([a.id!]), () => router.push("/admin/announcements"))}>Archive</Button>}
        <Button variant="outline" onClick={() => router.push("/admin/announcements")}>Cancel</Button>
        <Button variant="outline" disabled={pending} onClick={() => save("draft")}>Save draft</Button>
        {a.publishAt && <Button variant="outline" disabled={pending} onClick={() => save("scheduled")}>Schedule</Button>}
        <Button disabled={pending} onClick={() => save("published")}>{a.status === "published" ? "Update" : "Publish"}</Button>
      </EditorFooter>
    </div>
  );
}
