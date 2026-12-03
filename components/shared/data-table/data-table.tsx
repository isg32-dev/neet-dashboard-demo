"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Download, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toCsv, type CsvValue } from "@/lib/csv";
import { cn } from "@/lib/utils";
import { createAppColumnHelper, type AppTable } from "./table-hook";

const UTILITY = new Set(["select", "actions"]);

type AnyColumn = { id: string; columnDef: { header?: unknown } };
const columnLabel = (c: AnyColumn) => (typeof c.columnDef.header === "string" ? c.columnDef.header : c.id);

/**
 * The view for a table made with useAppTable. Toolbar: selection count + bulk actions, column chooser,
 * CSV export (visible columns, loaded rows only: big lists need a server export later).
 */
export function DataTable<TData extends { id: string }>({
  table,
  empty,
  csvName,
  bulkActions,
  toolbar,
  caption,
}: {
  table: AppTable<TData>;
  /** Shown instead of the table when there are no rows (usually an <EmptyState>). */
  empty: React.ReactNode;
  /** File name without extension. Omit to hide Export. */
  csvName?: string;
  /** Rendered when rows are selected; gets the selected row ids. */
  bulkActions?: (ids: string[]) => React.ReactNode;
  toolbar?: React.ReactNode;
  caption?: string;
}) {
  const rows = table.getRowModel().rows;
  const selected = table.getSelectedRowIds?.() ?? [];
  const hideable = table.getAllLeafColumns().filter((c) => c.getCanHide() && !UTILITY.has(c.id));

  /** Selected rows if any (A2 bulk "Export CSV"), else every loaded row, in the current sort order. */
  function exportCsv() {
    const cols = table.getVisibleLeafColumns().filter((c) => !UTILITY.has(c.id));
    const picked = selected.length ? rows.filter((r) => r.getIsSelected()) : rows;
    const csv = toCsv(
      cols.map(columnLabel),
      picked.map((r) => cols.map((c) => r.getValue(c.id) as CsvValue)),
    );
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    // Attached + delayed revoke: some Firefox/Safari versions drop downloads from detached anchors.
    const a = Object.assign(document.createElement("a"), { href: url, download: `${csvName}.csv` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {selected.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-brand-soft px-3 py-1.5 text-sm text-brand">
            <span className="font-medium">{selected.length} selected</span>
            {bulkActions?.(selected)}
            <Button variant="ghost" size="sm" onClick={() => table.resetRowSelection(true)}>
              Clear
            </Button>
          </div>
        ) : (
          toolbar
        )}
        <div className="ml-auto flex items-center gap-2">
          {hideable.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Columns3 /> Columns
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Show columns</DropdownMenuLabel>
                  {hideable.map((c) => (
                    <DropdownMenuCheckboxItem key={c.id} checked={c.getIsVisible()} onCheckedChange={(v) => c.toggleVisibility(!!v)}>
                      {columnLabel(c)}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {csvName && (
            <Button variant="outline" size="sm" onClick={exportCsv} disabled={rows.length === 0}>
              <Download /> {selected.length ? `Export ${selected.length}` : "Export"}
            </Button>
          )}
        </div>
      </div>

      {rows.length === 0 ? (
        empty
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          <Table>
            {caption && <caption className="sr-only">{caption}</caption>}
            <TableHeader className="bg-surface-2/60">
              {table.getHeaderGroups().map((g) => (
                <TableRow key={g.id} className="hover:bg-transparent">
                  {g.headers.map((h) => {
                    const sort = h.column.getCanSort() ? h.column.getIsSorted() : null;
                    return (
                      <TableHead
                        key={h.id}
                        aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : undefined}
                        className={cn("h-10 text-xs font-medium text-muted-foreground", h.column.id === "select" && "w-10")}
                      >
                        {h.isPlaceholder ? null : sort !== null ? (
                          <button
                            type="button"
                            onClick={h.column.getToggleSortingHandler()}
                            className="-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 hover:bg-surface-2 hover:text-fg"
                          >
                            <table.FlexRender header={h} />
                            {sort === "asc" ? <ArrowUp className="size-3.5" /> : sort === "desc" ? <ArrowDown className="size-3.5" /> : <ArrowUpDown className="size-3.5 opacity-50" />}
                          </button>
                        ) : (
                          <table.FlexRender header={h} />
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id} data-state={r.getIsSelected() ? "selected" : undefined}>
                  {r.getVisibleCells().map((c) => (
                    <TableCell key={c.id} className="py-2.5">
                      <table.FlexRender cell={c} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

/** Bulk-select checkbox column. Put it first in a list's columns. */
export function selectColumn<TData extends { id: string }>() {
  const h = createAppColumnHelper<TData>();
  return h.display({
    id: "select",
    enableHiding: false,
    enableSorting: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all"
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()}
        onCheckedChange={(v) => table.toggleAllRowsSelected(!!v)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox aria-label="Select row" checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />
    ),
  });
}

export type RowAction = { label: string; href?: string; onSelect?: () => void; destructive?: boolean };

/** Row actions in a "⋯" menu. Put it last. Destructive actions should open a confirm dialog (04 §1). */
export function actionsColumn<TData extends { id: string }>(actions: (row: TData) => RowAction[]) {
  const h = createAppColumnHelper<TData>();
  return h.display({
    id: "actions",
    enableHiding: false,
    enableSorting: false,
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger className={buttonVariants({ variant: "ghost", size: "icon-sm" })} aria-label="Row actions">
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {actions(row.original).map((a) =>
            a.href ? (
              <DropdownMenuItem key={a.label} render={<Link href={a.href} />}>
                {a.label}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem key={a.label} onClick={a.onSelect} variant={a.destructive ? "destructive" : "default"}>
                {a.label}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  });
}
