"use client";

import { Building2, CheckCircle2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { StatusChip } from "@/components/admin/status-chip";
import { useRun } from "@/components/admin/use-run";
import { DataTable, selectColumn } from "@/components/shared/data-table/data-table";
import { createAppColumnHelper, useAppTable } from "@/components/shared/data-table/table-hook";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { setCollegesPublishedAction } from "@/lib/actions/admin";

export type CollegeRow = { id: string; name: string; city: string; state: string; type: string; mbbs: number; bds: number; hasCutoffs: boolean; published: boolean; updated: string };

const h = createAppColumnHelper<CollegeRow>();
const columns = h.columns([
  selectColumn<CollegeRow>(),
  h.accessor("name", { header: "Name", cell: ({ row, getValue }) => <Link href={`/admin/colleges/${row.original.id}`} className="font-medium hover:text-brand">{getValue()}</Link> }),
  h.accessor("city", { header: "City" }),
  h.accessor("state", { header: "State" }),
  h.accessor("type", { header: "Type" }),
  h.accessor("mbbs", { header: "MBBS" }),
  h.accessor("bds", { header: "BDS" }),
  h.accessor("hasCutoffs", { header: "Cutoffs", cell: ({ getValue }) => (getValue() ? <CheckCircle2 className="size-4 text-success" aria-label="Has cutoffs" /> : <AlertTriangle className="size-4 text-warn" aria-label="No cutoffs" />) }),
  h.accessor("published", { header: "Status", cell: ({ getValue }) => <StatusChip status={getValue() ? "published" : "draft"} label={getValue() ? "Published" : "Hidden"} /> }),
  h.accessor("updated", { header: "Updated" }),
]);

export function CollegesTable({ rows, states, types }: { rows: CollegeRow[]; states: string[]; types: string[] }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState({ state: "", type: "", cut: "", pub: "" });
  const [pending, run] = useRun();
  const data = useMemo(() => rows.filter((r) => (!q || `${r.name} ${r.city}`.toLowerCase().includes(q.toLowerCase())) && (!f.state || r.state === f.state) && (!f.type || r.type === f.type) && (!f.cut || String(r.hasCutoffs) === f.cut) && (!f.pub || String(r.published) === f.pub)), [rows, q, f]);
  const table = useAppTable({ data, columns, initialState: { sorting: [{ id: "name", desc: false }] } });
  const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <DataTable
      table={table}
      caption="Colleges"
      csvName="colleges"
      toolbar={
        <div className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or city" className={`${sel} min-w-52 px-3`} aria-label="Search" />
          <select value={f.state} onChange={set("state")} className={sel} aria-label="State"><option value="">All states</option>{states.map((s) => <option key={s}>{s}</option>)}</select>
          <select value={f.type} onChange={set("type")} className={sel} aria-label="Type"><option value="">All types</option>{types.map((s) => <option key={s}>{s}</option>)}</select>
          <select value={f.cut} onChange={set("cut")} className={sel} aria-label="Has cutoffs"><option value="">Cutoffs: any</option><option value="true">Has cutoffs</option><option value="false">Missing cutoffs</option></select>
          <select value={f.pub} onChange={set("pub")} className={sel} aria-label="Published"><option value="">Published + hidden</option><option value="true">Published</option><option value="false">Hidden</option></select>
        </div>
      }
      bulkActions={(ids) => (
        <>
          <Button size="sm" disabled={pending} onClick={() => run(() => setCollegesPublishedAction(ids, true), () => table.resetRowSelection(true))}>Publish</Button>
          <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setCollegesPublishedAction(ids, false), () => table.resetRowSelection(true))}>Unpublish</Button>
        </>
      )}
      empty={<EmptyState icon={<Building2 />} title="No colleges match" />}
    />
  );
}
