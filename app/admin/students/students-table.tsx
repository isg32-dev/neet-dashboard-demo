"use client";

import { Users } from "lucide-react";
import Link from "next/link";

import { actionsColumn, DataTable, selectColumn } from "@/components/shared/data-table/data-table";
import { createAppColumnHelper, useAppTable } from "@/components/shared/data-table/table-hook";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/format";

/** Plain, serialisable row the server page passes in (A2 columns). Dates are ISO strings. */
export type StudentRow = {
  id: string;
  name: string;
  email: string;
  plan: string;
  expiresAt: string | null;
  state: string | null;
  rank: number | null;
  lastActiveAt: string | null;
  joinedAt: string;
};

const h = createAppColumnHelper<StudentRow>();
const columns = h.columns([
  selectColumn<StudentRow>(),
  h.accessor("name", {
    header: "Name",
    cell: ({ row, getValue }) => (
      <Link href={`/admin/students/${row.original.id}`} className="font-medium hover:text-brand">
        {getValue()}
      </Link>
    ),
  }),
  h.accessor("email", { header: "Email", cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span> }),
  h.accessor("plan", { header: "Plan", cell: ({ getValue }) => <Badge variant="outline">{getValue()}</Badge> }),
  h.accessor((r) => r.expiresAt ?? undefined, { id: "expiresAt", header: "Expiry", sortUndefined: "last", cell: ({ getValue }) => fmtDate(getValue()) }),
  h.accessor("state", { header: "State", cell: ({ getValue }) => getValue() ?? "–" }),
  h.accessor((r) => r.rank ?? undefined, { id: "rank", header: "Rank", sortUndefined: "last", cell: ({ getValue }) => (getValue() == null ? "–" : formatNumber(getValue()!)) }),
  h.accessor((r) => r.lastActiveAt ?? undefined, { id: "lastActiveAt", header: "Last active", sortUndefined: "last", cell: ({ getValue }) => fmtDate(getValue()) }),
  h.accessor("joinedAt", { header: "Joined", cell: ({ getValue }) => fmtDate(getValue()) }),
  actionsColumn<StudentRow>((s) => [
    { label: "Open", href: `/admin/students/${s.id}` },
    { label: "Assign plan", href: `/admin/students/${s.id}#plan` },
  ]),
]);

// Nullable columns map null → undefined in the accessor so sortUndefined: "last" applies (it ignores null).
const fmtDate = (iso: string | null | undefined) => (iso ? formatDate(new Date(iso)) : "–");

export function StudentsTable({ rows }: { rows: StudentRow[] }) {
  const table = useAppTable({ data: rows, columns, initialState: { sorting: [{ id: "joinedAt", desc: true }] } });
  return (
    <DataTable
      table={table}
      caption="Students"
      csvName="students"
      empty={<EmptyState icon={<Users />} title="No students yet" description="Students appear here after they sign up." />}
      // Bulk actions (assign / extend plan, email, block) are wired in M7.
    />
  );
}
