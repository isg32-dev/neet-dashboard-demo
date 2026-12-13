"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { updateMarksRankAction } from "@/lib/actions/admin";
import { formatNumber } from "@/lib/format";
import { useRun } from "./use-run";

export function UseInPredictorToggle({ year, on }: { year: number; on: boolean }) {
  const [pending, run] = useRun();
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" disabled={pending} checked={on} onChange={(e) => run(() => updateMarksRankAction(year, { useInPredictor: e.target.checked }))} className="size-4 accent-[var(--color-brand)]" />
      Use in the rank predictor
    </label>
  );
}

/** Score → rank table with inline edit (logged). */
export function PointsTable({ year, points }: { year: number; points: { score: number; rank: number }[] }) {
  const [edit, setEdit] = useState<{ score: number; rank: string } | null>(null);
  const [pending, run] = useRun();
  return (
    <div className="max-h-80 overflow-y-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-surface-2 text-left text-xs text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Score</th><th className="px-3 py-2 font-medium">All India rank</th></tr></thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.score} className="border-t border-border">
              <td className="px-3 py-1.5 tabular-nums">{p.score}</td>
              <td className="px-3 py-1">
                {edit?.score === p.score ? (
                  <span className="flex gap-1">
                    <Input value={edit.rank} onChange={(e) => setEdit({ ...edit, rank: e.target.value.replace(/\D/g, "") })} className="h-7 w-28" autoFocus aria-label="Rank" onKeyDown={(e) => e.key === "Enter" && run(() => updateMarksRankAction(year, { point: { score: p.score, rank: Number(edit.rank) } }), () => setEdit(null))} />
                    <button type="button" disabled={pending} className="text-xs font-medium text-brand" onClick={() => run(() => updateMarksRankAction(year, { point: { score: p.score, rank: Number(edit.rank) } }), () => setEdit(null))}>Save</button>
                  </span>
                ) : (
                  <button type="button" className="tabular-nums hover:text-brand" onClick={() => setEdit({ score: p.score, rank: String(p.rank) })}>{formatNumber(p.rank)}</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
