"use client";

import { ArrowDown, ArrowUp, GripVertical, Printer, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { reorderShortlistAction, shortlistNoteAction, toggleShortlistAction } from "@/lib/actions/student";
import type { Chance } from "@/lib/predictor/chance";
import { cn } from "@/lib/utils";

export type ShortRow = { id: string; slug: string; name: string; state: string; type: string; chance: Chance | null; reason: string; closing: string; fee: string; note: string };

/** S6: drag (or ↑↓) to reorder, notes save on blur, select 2–4 to compare. */
export function ShortlistTable({ rows: initial, canPrint }: { rows: ShortRow[]; canPrint: boolean }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [selected, setSelected] = useState<string[]>([]);
  const [drag, setDrag] = useState<number | null>(null);
  const [, start] = useTransition();
  const save = (next: ShortRow[]) => {
    setRows(next);
    start(() => reorderShortlistAction(next.map((r) => r.id)));
  };
  const move = (from: number, to: number) => {
    if (to < 0 || to >= rows.length || from === to) return;
    const next = rows.slice();
    next.splice(to, 0, next.splice(from, 1)[0]!);
    save(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <Button size="sm" disabled={selected.length < 2} onClick={() => router.push(`/app/compare?ids=${selected.join(",")}`)}>Compare selected ({selected.length})</Button>
        <span className="text-xs text-muted-foreground">Select 2–4 colleges</span>
        <span className="ml-auto flex gap-2">
          {canPrint && <Button size="sm" variant="outline" onClick={() => window.print()}><Printer /> Download as PDF</Button>}
          <Link href="/app/predictors/college" className={buttonVariants({ size: "sm", variant: "outline" })}>Add more</Link>
        </span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
            <tr>{["", "#", "College", "Chance (AIQ)", "Last closing", "Fee / yr", "Notes", ""].map((h, i) => <th key={i} className="px-3 py-2.5 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={r.id}
                draggable
                onDragStart={() => setDrag(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (drag != null) move(drag, i); setDrag(null); }}
                className={cn("border-t border-border", drag === i && "opacity-50")}
              >
                <td className="w-16 px-3 py-2 print:hidden">
                  <span className="flex items-center gap-1">
                    <GripVertical className="size-4 cursor-grab text-subtle" aria-hidden />
                    <input type="checkbox" aria-label={`Select ${r.name}`} checked={selected.includes(r.id)} disabled={!selected.includes(r.id) && selected.length >= 4} onChange={(e) => setSelected(e.target.checked ? [...selected, r.id] : selected.filter((x) => x !== r.id))} className="size-4 accent-[var(--color-brand)]" />
                  </span>
                </td>
                <td className="px-3 py-2 text-muted-foreground tabular-nums">{i + 1}</td>
                <td className="max-w-64 px-3 py-2">
                  <Link href={`/app/colleges/${r.slug}`} className="block truncate font-medium hover:text-brand">{r.name}</Link>
                  <span className="text-xs text-muted-foreground">{r.state} · {r.type}</span>
                </td>
                <td className="px-3 py-2">{r.chance ? <ChanceBadge chance={r.chance} reason={r.reason} /> : <span className="text-xs text-muted-foreground">{r.reason}</span>}</td>
                <td className="px-3 py-2 tabular-nums">{r.closing}</td>
                <td className="px-3 py-2 tabular-nums">{r.fee}</td>
                <td className="px-3 py-2">
                  <input
                    defaultValue={r.note}
                    placeholder="e.g. Ask about bond"
                    maxLength={200}
                    aria-label={`Note for ${r.name}`}
                    onBlur={(e) => e.target.value !== r.note && start(async () => { await shortlistNoteAction(r.id, e.target.value); toast.success("Note saved"); })}
                    className="h-8 w-48 rounded-lg border border-transparent bg-transparent px-2 text-sm hover:border-border focus:border-brand focus:outline-none"
                  />
                </td>
                <td className="px-3 py-2 print:hidden">
                  <span className="flex items-center gap-0.5">
                    <button type="button" aria-label="Move up" onClick={() => move(i, i - 1)} className="grid size-7 place-items-center rounded-md hover:bg-surface-2 disabled:opacity-30" disabled={i === 0}><ArrowUp className="size-3.5" /></button>
                    <button type="button" aria-label="Move down" onClick={() => move(i, i + 1)} className="grid size-7 place-items-center rounded-md hover:bg-surface-2 disabled:opacity-30" disabled={i === rows.length - 1}><ArrowDown className="size-3.5" /></button>
                    <button
                      type="button"
                      aria-label={`Remove ${r.name}`}
                      onClick={() => {
                        setRows(rows.filter((x) => x.id !== r.id));
                        start(async () => {
                          await toggleShortlistAction(r.id);
                          toast.success("Removed from shortlist", { action: { label: "Undo", onClick: () => void toggleShortlistAction(r.id).then(() => router.refresh()) } });
                        });
                      }}
                      className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-danger-soft hover:text-danger"
                    >
                      <X className="size-3.5" />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
