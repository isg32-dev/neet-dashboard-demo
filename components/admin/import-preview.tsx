"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { discardImportAction, matchImportCollegeAction, publishImportAction, rollbackImportAction } from "@/lib/actions/admin";
import { toCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import { useRun } from "./use-run";

type Issue = { column?: string; message: string };
type Data = Record<string, unknown>;
export type PreviewProps = {
  id: string;
  status: string;
  errors: { row: number; values: Record<string, unknown>; issues: Issue[] }[];
  warnings: { data: Data; issues: Issue[] }[];
  unmatched: { code: string; name: string | null; rows: number[] }[];
  valid: Data[];
  colleges: { id: string; name: string }[];
};

const show = (d: Data) => ["row", "collegeCode", "collegeName", "seatType", "category", "pwd", "openingRank", "closingRank", "seats", "score", "rank"].filter((k) => k in d).map((k) => `${k === "row" ? "Row" : k}: ${typeof d[k] === "boolean" ? (d[k] ? "Y" : "N") : String(d[k] ?? "—")}`).join(" · ");

/** A10 preview: tabs Errors / Warnings / Unmatched / Valid · Publish (blocked by errors) · error report · Discard / Roll back. */
export function ImportPreview(p: PreviewProps) {
  const router = useRouter();
  const tabs = [["errors", `Errors (${p.errors.length})`], ["warnings", `Warnings (${p.warnings.length})`], ["unmatched", `Unmatched colleges (${p.unmatched.length})`], ["valid", `Valid (${p.valid.length})`]] as const;
  const [tab, setTab] = useState<(typeof tabs)[number][0]>(p.errors.length ? "errors" : p.unmatched.length ? "unmatched" : p.warnings.length ? "warnings" : "valid");
  const [pending, run] = useRun();
  const [match, setMatch] = useState<Record<string, string>>({});
  const preview = p.status === "preview";
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {preview && (
          <>
            <Button disabled={pending || p.errors.length > 0} title={p.errors.length ? "Fix the errors first" : undefined} onClick={() => run(() => publishImportAction(p.id))}>Publish</Button>
            <Button variant="outline" disabled={pending} onClick={() => run(() => discardImportAction(p.id), () => router.push("/admin/data/imports"))}>Discard</Button>
          </>
        )}
        {p.status === "published" && <Button variant="outline" disabled={pending} onClick={() => confirm("Restore the data exactly as it was before this import?") && run(() => rollbackImportAction(p.id))}>Roll back</Button>}
        {p.errors.length > 0 && (
          <Button
            variant="ghost"
            onClick={() => {
              const csv = toCsv(["Row", "Problems", "Values"], p.errors.map((e) => [e.row, e.issues.map((i) => (i.column ? `${i.column}: ` : "") + i.message).join("; "), JSON.stringify(e.values)]));
              const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
              const a = Object.assign(document.createElement("a"), { href: url, download: `import-${p.id}-errors.csv` });
              document.body.append(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
          >
            Download error report
          </Button>
        )}
      </div>
      <nav className="flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap", tab === k ? "border-brand text-brand" : "border-transparent text-muted-foreground")}>{l}</button>)}
      </nav>
      <div className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
        {tab === "errors" && (p.errors.length === 0 ? <p className="text-sm text-muted-foreground">No errors.</p> : p.errors.map((e) => (
          <div key={e.row} className="rounded-xl border border-danger/30 bg-danger-soft/40 px-3 py-2 text-sm">
            <strong>Row {e.row}</strong>: {e.issues.map((i) => (i.column ? `${i.column}: ` : "") + i.message).join(" · ")}
          </div>
        )))}
        {tab === "warnings" && (p.warnings.length === 0 ? <p className="text-sm text-muted-foreground">No warnings.</p> : p.warnings.map((w, i) => (
          <div key={i} className="rounded-xl border border-warn/30 bg-warn-soft/50 px-3 py-2 text-sm">
            <span className="text-muted-foreground">{show(w.data)}</span><br />{w.issues.map((x) => x.message).join(" · ")}
          </div>
        )))}
        {tab === "unmatched" && (p.unmatched.length === 0 ? <p className="text-sm text-muted-foreground">Every college code matched.</p> : p.unmatched.map((u) => (
          <div key={u.code} className="flex flex-wrap items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm">
            <span className="font-mono font-semibold">{u.code}</span>
            <span className="text-muted-foreground">{u.name ?? "no name in file"} · {u.rows.length} rows</span>
            {preview && (
              <span className="ml-auto flex items-center gap-2">
                <select value={match[u.code] ?? ""} onChange={(e) => setMatch({ ...match, [u.code]: e.target.value })} className="h-8 max-w-64 rounded-lg border border-border-strong bg-surface px-2 text-sm" aria-label={`Match ${u.code}`}>
                  <option value="">Match to a college…</option>
                  {p.colleges.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <Button size="sm" disabled={!match[u.code] || pending} onClick={() => run(() => matchImportCollegeAction(p.id, u.code, match[u.code]!))}>Match</Button>
                <Link href="/admin/colleges/new" className="text-xs font-medium text-brand">Create new</Link>
              </span>
            )}
          </div>
        )))}
        {tab === "valid" && (p.valid.length === 0 ? <p className="text-sm text-muted-foreground">No valid rows yet.</p> : (
          <>
            {p.valid.slice(0, 200).map((v, i) => <div key={i} className="rounded-lg px-3 py-1.5 text-sm odd:bg-surface-2/50">{show(v)}</div>)}
            {p.valid.length > 200 && <p className="text-xs text-muted-foreground">Showing 200 of {p.valid.length}.</p>}
          </>
        ))}
      </div>
    </div>
  );
}
