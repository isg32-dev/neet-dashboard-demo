"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveEmailTemplateAction, sendTestEmailAction } from "@/lib/actions/admin";
import type { EmailTemplate } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { Field } from "./fields";
import { useRun } from "./use-run";

const SAMPLE: Record<string, string> = { name: "Diya", plan: "Companion", expiry: "25 Jul 2027", title: "MCC Round 2 choice filling is open", link: "https://example.invalid", date: "22 Jul 2027, 5:00 PM", code: "123456" };
const fill = (t: string) => t.replace(/\{\{(\w+)\}\}/g, (_, k: string) => SAMPLE[k] ?? `{{${k}}}`);

/** A17 emails: list left, editor + rendered preview right. Super admins edit; admins view and send tests. */
export function EmailTemplates({ templates, canEdit }: { templates: EmailTemplate[]; canEdit: boolean }) {
  const [key, setKey] = useState(templates[0]?.key ?? "");
  const [drafts, setDrafts] = useState(() => Object.fromEntries(templates.map((t) => [t.key, t])));
  const [pending, run] = useRun();
  const t = drafts[key]!;
  const set = (p: Partial<EmailTemplate>) => setDrafts({ ...drafts, [key]: { ...t, ...p } });
  return (
    <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
      <nav className="flex flex-col gap-0.5">
        {templates.map((x) => <button key={x.key} type="button" onClick={() => setKey(x.key)} className={cn("rounded-xl px-3 py-2 text-left text-sm", key === x.key ? "bg-brand-soft font-medium text-brand" : "text-muted-foreground hover:bg-surface-2")}>{x.name}</button>)}
      </nav>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="gap-4 p-5">
          {!canEdit && <p className="rounded-xl bg-surface-2 px-3 py-2 text-sm">View only. A super admin can edit templates.</p>}
          <Field label="Subject"><Input disabled={!canEdit} value={t.subject} onChange={(e) => set({ subject: e.target.value })} placeholder="e.g. Your {{plan}} plan is active" /></Field>
          <Field label="Body" hint="Placeholders: {{name}} {{plan}} {{expiry}} {{title}} {{link}} {{date}} {{code}}"><Textarea disabled={!canEdit} value={t.body} onChange={(e) => set({ body: e.target.value })} className="min-h-56 font-mono text-xs" /></Field>
          <div className="flex gap-2">
            {canEdit && <Button disabled={pending} onClick={() => run(() => saveEmailTemplateAction(t))}>Save</Button>}
            <Button variant="outline" disabled={pending} onClick={() => run(() => sendTestEmailAction(t.key))}>Send test to me</Button>
          </div>
        </Card>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">Preview with sample values</span>
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <p className="border-b border-border pb-3 text-sm"><span className="text-muted-foreground">Subject: </span><strong>{fill(t.subject)}</strong></p>
            <div className="pt-3 text-sm whitespace-pre-line">{fill(t.body)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
