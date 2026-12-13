"use client";

import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { bulkPreviewAction } from "@/lib/actions/admin";
import { AssignPlanDrawer } from "./assign-plan";

type Match = { email: string; userId: string | null; name: string | null };

/** A4b: paste emails (or upload a CSV) → preview matches → assign to the matched accounts. */
export function BulkAssign({ today, defaultEnd }: { today: string; defaultEnd: string }) {
  const [text, setText] = useState("");
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [pending, start] = useTransition();
  const found = matches?.filter((m) => m.userId) ?? [];
  return (
    <div className="flex flex-col gap-5">
      <Card className="gap-3 p-5">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={"One email per line, e.g.\nstudent1@example.com\nstudent2@example.com"} className="min-h-40 font-mono text-sm" aria-label="Emails" />
        <div className="flex flex-wrap items-center gap-3">
          <label className="cursor-pointer text-sm font-medium text-brand">
            Upload CSV
            <input type="file" accept=".csv,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setText((await f.text()).replace(/,/g, "\n")); }} />
          </label>
          <Button className="ml-auto" disabled={pending || !text.trim()} onClick={() => start(async () => setMatches(await bulkPreviewAction(text)))}>Preview</Button>
        </div>
      </Card>
      {matches && (
        <Card className="gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{found.length} matched · {matches.length - found.length} with no account</h2>
            <AssignPlanDrawer userIds={found.map((m) => m.userId!)} today={today} defaultEnd={defaultEnd} trigger={<Button disabled={!found.length}>Assign to {found.length}</Button>} />
          </div>
          <ul className="flex flex-col gap-1.5 text-sm">
            {matches.map((m) => (
              <li key={m.email} className="flex items-center gap-2">
                {m.userId ? <CheckCircle2 className="size-4 text-success" /> : <AlertTriangle className="size-4 text-warn" />}
                <span className="font-mono">{m.email}</span>
                <span className="text-muted-foreground">{m.name ?? "No account yet. They can sign up, then you assign."}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
