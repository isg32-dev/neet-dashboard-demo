import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { History } from "@/components/admin/history";
import { ImportPreview, type PreviewProps } from "@/components/admin/import-preview";
import { StatusChip } from "@/components/admin/status-chip";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getImport, scopeRowCount } from "@/lib/data/admin";
import { getCounsellings, listColleges } from "@/lib/data/catalog";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Import preview" };

export default function Page(props: PageProps<"/admin/data/imports/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Preview params={props.params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: Promise<{ id: string }> }) {
  await staffContext();
  const { id } = await params;
  const b = await getImport(id);
  if (!b) notFound();
  const [counsellings, colleges, existing] = await Promise.all([getCounsellings(true), listColleges({ includeUnpublished: true }), scopeRowCount(b.kind, b.counselling, b.year, b.round, b.course)]);
  const r = (b.report ?? { errors: [], warnings: [], unmatched: [], valid: [] }) as Omit<PreviewProps, "id" | "status" | "colleges">;
  const scope = [counsellings.find((c) => c.code === b.counselling)?.name, b.year, b.round, b.course].filter(Boolean).join(" · ");
  return (
    <>
      <PageHeader crumb={{ label: "Import history", href: "/admin/data/imports" }} title={`Import preview`} description={<>{scope} · {b.source || "no source note"} · uploaded {formatDateTime(b.createdAt)} <StatusChip status={b.status} className="ml-1" /></>} />
      <StatGrid>
        <StatCard label="Rows" value={formatNumber(b.rows)} />
        <StatCard label="Valid" value={formatNumber(r.valid.length)} tone="success" />
        <StatCard label="Warnings" value={formatNumber(r.warnings.length)} tone={r.warnings.length ? "warn" : undefined} />
        <StatCard label="Errors" value={formatNumber(r.errors.length)} tone={r.errors.length ? "danger" : undefined} />
      </StatGrid>
      {b.status === "preview" && (
        <Card className="p-4 text-sm">
          {existing > 0 ? <p>Publishing will <strong>replace</strong> the existing data for {scope} ({formatNumber(existing)} rows). You can roll back afterwards.</p> : <p>Publishing will <strong>add</strong> new data for {scope}.</p>}
        </Card>
      )}
      <ImportPreview id={b.id} status={b.status} errors={r.errors} warnings={r.warnings} unmatched={r.unmatched} valid={r.valid} colleges={colleges.map((c) => ({ id: c.id, name: c.name }))} />
      <History entity="ImportBatch" entityId={b.id} />
    </>
  );
}
