import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { StatusChip } from "@/components/admin/status-chip";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getUsersById, listImports } from "@/lib/data/admin";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Import history" };

const KIND = { cutoff: "Cutoffs", seat_matrix: "Seat matrix", marks_rank: "Marks vs rank" } as const;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <Imports />
    </Suspense>
  );
}

async function Imports() {
  await staffContext();
  const [list, users] = await Promise.all([listImports(), getUsersById()]);
  return (
    <>
      <PageHeader title="Import history" description="Every uploaded file. Publishing replaces data for that scope; rolling back restores it exactly." />
      {list.length === 0 ? <EmptyState title="No imports yet" action={{ label: "Import cutoffs", href: "/admin/data/cutoffs" }} /> : (
        <Card className="gap-0 overflow-x-auto p-0">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground"><tr>{["Type", "Scope", "Rows", "Valid / warn / errors", "Uploaded by", "Date", "Status"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id} className="border-t border-border">
                  <td className="px-4 py-2.5"><Link href={`/admin/data/imports/${b.id}`} className="font-medium hover:text-brand">{KIND[b.kind]}</Link></td>
                  <td className="px-4 py-2.5">{[b.counselling, b.year, b.round, b.course].filter(Boolean).join(" · ")}<span className="block text-xs text-muted-foreground">{b.source}</span></td>
                  <td className="px-4 py-2.5 tabular-nums">{formatNumber(b.rows)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{b.valid} / {b.warnings} / <span className={b.errors ? "font-semibold text-danger" : ""}>{b.errors}</span>{b.unmatched > 0 && <span className="text-warn-fg"> · {b.unmatched} unmatched</span>}</td>
                  <td className="px-4 py-2.5">{users[b.uploadedBy]?.name ?? b.uploadedBy}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{formatDateTime(b.createdAt)}</td>
                  <td className="px-4 py-2.5"><StatusChip status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
