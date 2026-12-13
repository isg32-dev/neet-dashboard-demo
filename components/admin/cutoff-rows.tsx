"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { deleteCutoffsAction, updateCutoffAction } from "@/lib/actions/admin";
import { formatNumber } from "@/lib/format";
import { useRun } from "./use-run";

type Row = { id: string; college: string; seatType: string; category: string; pwd: boolean; opening: number | null; closing: number; round: string; year: number; batch: string };

/** A7 browse table: closing/opening ranks editable inline (logged), bulk delete. */
export function CutoffRows({ rows }: { rows: Row[] }) {
  const [sel, setSel] = useState<string[]>([]);
  const [edit, setEdit] = useState<{ id: string; closing: string; opening: string } | null>(null);
  const [pending, run] = useRun();
  return (
    <div className="flex flex-col gap-2">
      {sel.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-brand-soft px-3 py-1.5 text-sm text-brand">
          {sel.length} selected
          <Button size="sm" variant="destructive" disabled={pending} onClick={() => confirm(`Delete ${sel.length} rows? This is logged.`) && run(() => deleteCutoffsAction(sel), () => setSel([]))}>Delete</Button>
          <Button size="sm" variant="ghost" onClick={() => setSel([])}>Clear</Button>
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-8 px-3 py-2.5"><input type="checkbox" aria-label="Select all" checked={sel.length === rows.length && rows.length > 0} onChange={(e) => setSel(e.target.checked ? rows.map((r) => r.id) : [])} className="size-4 accent-[var(--color-brand)]" /></th>
              {["College", "Quota", "Category", "PwD", "Opening", "Closing", "Round", "Year", "Batch", ""].map((h) => <th key={h} className="px-3 py-2.5 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="px-3 py-2"><input type="checkbox" aria-label="Select row" checked={sel.includes(r.id)} onChange={(e) => setSel(e.target.checked ? [...sel, r.id] : sel.filter((x) => x !== r.id))} className="size-4 accent-[var(--color-brand)]" /></td>
                <td className="max-w-64 truncate px-3 py-2">{r.college}</td>
                <td className="px-3 py-2">{r.seatType}</td>
                <td className="px-3 py-2">{r.category}</td>
                <td className="px-3 py-2">{r.pwd ? "Y" : "N"}</td>
                {edit?.id === r.id ? (
                  <>
                    <td className="px-2 py-1"><input value={edit.opening} onChange={(e) => setEdit({ ...edit, opening: e.target.value.replace(/\D/g, "") })} className="h-8 w-24 rounded-lg border border-border-strong bg-surface px-2" aria-label="Opening rank" /></td>
                    <td className="px-2 py-1"><input value={edit.closing} onChange={(e) => setEdit({ ...edit, closing: e.target.value.replace(/\D/g, "") })} className="h-8 w-24 rounded-lg border border-brand bg-surface px-2" aria-label="Closing rank" autoFocus /></td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2 text-muted-foreground tabular-nums">{r.opening != null ? formatNumber(r.opening) : "—"}</td>
                    <td className="px-3 py-2 font-semibold tabular-nums">{formatNumber(r.closing)}</td>
                  </>
                )}
                <td className="px-3 py-2">{r.round}</td>
                <td className="px-3 py-2">{r.year}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{r.batch}</td>
                <td className="px-3 py-2 text-right">
                  {edit?.id === r.id ? (
                    <span className="flex gap-1">
                      <Button size="sm" disabled={pending} onClick={() => run(() => updateCutoffAction(r.id, Number(edit.closing), edit.opening ? Number(edit.opening) : null), () => setEdit(null))}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEdit(null)}>Cancel</Button>
                    </span>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setEdit({ id: r.id, closing: String(r.closing), opening: r.opening != null ? String(r.opening) : "" })}>Edit</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
