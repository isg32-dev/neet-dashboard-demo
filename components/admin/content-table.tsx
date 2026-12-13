"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { DataTable, selectColumn } from "@/components/shared/data-table/data-table";
import { createAppColumnHelper, useAppTable } from "@/components/shared/data-table/table-hook";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { deleteApplicationsAction, setApplicationsPublishedAction } from "@/lib/actions/admin";
import { StatusChip } from "./status-chip";
import { useRun } from "./use-run";

/** Generic admin content list: title links to ?edit=id, extra text columns, a status chip and a search box. */
export type ContentRow = { id: string; title: string; status: string; cols: Record<string, string | number>; image?: string | null };

export function ContentTable({ rows, base, colNames, csvName, bulk }: { rows: ContentRow[]; base: string; colNames: string[]; csvName: string; bulk?: "applications" }) {
  const [q, setQ] = useState("");
  const [pending, run] = useRun();
  const columns = useMemo(() => {
    const h = createAppColumnHelper<ContentRow>();
    return h.columns([
      ...(bulk ? [selectColumn<ContentRow>()] : []),
      h.accessor("title", {
        header: "Title",
        cell: ({ row, getValue }) => (
          <Link href={`${base}?edit=${row.original.id}`} className="flex items-center gap-3 font-medium hover:text-brand">
            {row.original.image !== undefined && (
              <span className="relative h-9 w-16 shrink-0 overflow-hidden rounded-md bg-surface-2">
                {row.original.image && <Image src={row.original.image} alt="" fill sizes="64px" className="object-cover" />}
              </span>
            )}
            {getValue()}
          </Link>
        ),
      }),
      ...colNames.map((n) => h.accessor((r) => r.cols[n] ?? "", { id: n, header: n })),
      h.accessor("status", { header: "Status", cell: ({ getValue }) => <StatusChip status={getValue()} /> }),
    ]);
  }, [base, colNames, bulk]);
  const data = useMemo(() => rows.filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const table = useAppTable({ data, columns });
  return (
    <DataTable
      table={table}
      csvName={csvName}
      toolbar={<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles" className="h-9 w-60 rounded-xl border border-border-strong bg-surface px-3 text-sm" />}
      bulkActions={
        bulk
          ? (ids) => (
              <>
                <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setApplicationsPublishedAction(ids, true), () => table.resetRowSelection(true))}>Publish</Button>
                <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setApplicationsPublishedAction(ids, false), () => table.resetRowSelection(true))}>Unpublish</Button>
                <Button size="sm" variant="destructive" disabled={pending} onClick={() => confirm(`Delete ${ids.length}?`) && run(() => deleteApplicationsAction(ids), () => table.resetRowSelection(true))}>Delete</Button>
              </>
            )
          : undefined
      }
      empty={<EmptyState title="Nothing here yet" />}
    />
  );
}
