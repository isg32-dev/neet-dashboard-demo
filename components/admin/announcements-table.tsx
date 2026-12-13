"use client";

import { Megaphone } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { DataTable, selectColumn } from "@/components/shared/data-table/data-table";
import { createAppColumnHelper, useAppTable } from "@/components/shared/data-table/table-hook";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { archiveAnnouncementsAction } from "@/lib/actions/admin";
import { StatusChip } from "./status-chip";
import { useRun } from "./use-run";

type Row = { id: string; title: string; tags: string; status: string; published: string; views: number; clicks: number; notified: string };
const h = createAppColumnHelper<Row>();
const columns = h.columns([
  selectColumn<Row>(),
  h.accessor("title", { header: "Title", cell: ({ row, getValue }) => <Link href={`/admin/announcements?edit=${row.original.id}`} className="font-medium hover:text-brand">{getValue()}</Link> }),
  h.accessor("tags", { header: "Tags" }),
  h.accessor("status", { header: "Status", cell: ({ getValue }) => <StatusChip status={getValue()} /> }),
  h.accessor("published", { header: "Published" }),
  h.accessor("views", { header: "Views" }),
  h.accessor("clicks", { header: "Link clicks" }),
  h.accessor("notified", { header: "Notified" }),
]);

export function AnnouncementsTable({ rows }: { rows: Row[] }) {
  const [status, setStatus] = useState("");
  const [pending, run] = useRun();
  const data = useMemo(() => rows.filter((r) => (status ? r.status === status : r.status !== "archived")), [rows, status]);
  const table = useAppTable({ data, columns });
  return (
    <DataTable
      table={table}
      csvName="announcements"
      toolbar={
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Status">
          <option value="">All (not archived)</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="published">Published</option><option value="archived">Archived (trash)</option>
        </select>
      }
      bulkActions={(ids) => <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => archiveAnnouncementsAction(ids), () => table.resetRowSelection(true))}>Archive</Button>}
      empty={<EmptyState icon={<Megaphone />} title="No announcements here" />}
    />
  );
}
