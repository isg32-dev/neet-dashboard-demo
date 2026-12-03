/**
 * One TanStack Table v9 setup for every admin list (design/04 §1 "Admin data table"): sortable columns,
 * column chooser, bulk-select. Client-only: import it from "use client" files.
 *
 * Column definitions hold functions, so they can't cross from a Server Component. Each list gets a
 * small client file with its own columns (createAppColumnHelper<Row>()) that calls useAppTable;
 * the page (server) passes plain rows with a stable string `id`.
 */
import {
  columnVisibilityFeature,
  createSortedRowModel,
  createTableHook,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";

export const { createAppColumnHelper, useAppTable, useTableContext } = createTableHook({
  features: tableFeatures({
    rowSortingFeature,
    sortedRowModel: createSortedRowModel(),
    sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic, datetime: sortFn_datetime, text: sortFn_text },
    columnVisibilityFeature,
    rowSelectionFeature,
  }),
  getRowId: (row: { id: string }) => row.id,
  enableSortingRemoval: true,
  // Ranks and dates read best ascending first (most competitive rank on top); TanStack defaults numbers to desc.
  sortDescFirst: false,
});

export type AppTable<TData extends { id: string }> = ReturnType<typeof useAppTable<TData>>;
