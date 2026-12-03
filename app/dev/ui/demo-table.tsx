"use client";

import { actionsColumn, DataTable, selectColumn } from "@/components/shared/data-table/data-table";
import { createAppColumnHelper, useAppTable } from "@/components/shared/data-table/table-hook";
import { ChanceBadge } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { Chance } from "@/lib/predictor/chance";

// Gallery-only sample rows: obviously fake names and round numbers, never shown outside /dev/ui.
type Row = { id: string; college: string; type: string; closing: number | null; chance: Chance };
const ROWS: Row[] = [
  { id: "1", college: "[College A]", type: "Govt", closing: 5000, chance: "good" },
  { id: "2", college: "[College B]", type: "Deemed", closing: 12000, chance: "may" },
  { id: "3", college: "[College C]", type: "Private", closing: 3000, chance: "tough" },
  { id: "4", college: "[College D]", type: "Govt", closing: null, chance: "tough" },
];

const h = createAppColumnHelper<Row>();
const columns = h.columns([
  selectColumn<Row>(),
  h.accessor("college", { header: "College", cell: ({ getValue }) => <span className="font-medium">{getValue()}</span> }),
  h.accessor("type", { header: "Type" }),
  // null → undefined so sortUndefined: "last" applies (it ignores null).
  h.accessor((r) => r.closing ?? undefined, {
    id: "closing",
    header: "Closing rank",
    sortUndefined: "last",
    cell: ({ getValue }) => (getValue() == null ? "–" : formatNumber(getValue()!)),
  }),
  h.accessor("chance", {
    header: "Chance",
    enableSorting: false,
    cell: ({ row }) => <ChanceBadge chance={row.original.chance} reason={row.original.closing == null ? "No past data" : `Closed at ${formatNumber(row.original.closing)} in R2`} />,
  }),
  actionsColumn<Row>(() => [{ label: "Open", href: "#" }, { label: "Delete", onSelect: () => {}, destructive: true }]),
]);

export function DemoTable({ empty = false }: { empty?: boolean }) {
  const table = useAppTable({ data: empty ? NONE : ROWS, columns });
  return (
    <DataTable
      table={table}
      csvName="demo"
      empty={<EmptyState title="No colleges match" description="Try removing a filter." action={<Button variant="outline" size="sm">Clear filters</Button>} />}
      bulkActions={() => <Button size="sm" variant="outline">Assign plan</Button>}
    />
  );
}
const NONE: Row[] = [];
