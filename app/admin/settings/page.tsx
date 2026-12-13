import type { Metadata } from "next";
import { Suspense } from "react";

import { SettingsForm } from "@/components/admin/settings-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CsvButton } from "@/components/student/csv-button";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getAudit, getSettings, getUsersById, listStaff } from "@/lib/data/admin";
import { formatDateTime, isoDateIst } from "@/lib/format";

export const metadata: Metadata = { title: "Settings" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default function Page(props: PageProps<"/admin/settings">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsBody searchParams={props.searchParams} />
    </Suspense>
  );
}

async function SettingsBody({ searchParams }: { searchParams: Promise<SP> }) {
  await staffContext("super_admin");
  const sp = await searchParams;
  const f = { actorId: one(sp.actor), entity: one(sp.entity), action: one(sp.action), from: one(sp.from), to: one(sp.to) };
  const [settings, all, users, staff] = await Promise.all([getSettings(), getAudit(), getUsersById(), listStaff()]);
  const entities = [...new Set(all.map((a) => a.entity))].sort();
  const actions = [...new Set(all.map((a) => a.action))].sort();
  const rows = all
    .filter((a) => (!f.actorId || a.actorId === f.actorId) && (!f.entity || a.entity === f.entity) && (!f.action || a.action === f.action) && (!f.from || isoDateIst(a.at) >= f.from) && (!f.to || isoDateIst(a.at) <= f.to))
    .sort((a, b) => b.at.getTime() - a.at.getTime());
  const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";
  const who = (id: string) => users[id]?.name ?? users[id]?.email ?? id;
  return (
    <>
      <PageHeader title="Settings" description="Super admins only." />
      <SettingsForm initial={settings} />
      <h2 className="mt-2 text-lg font-semibold" id="audit">Audit log</h2>
      <form className="flex flex-wrap items-center gap-2" action="/admin/settings#audit">
        <select name="actor" defaultValue={f.actorId ?? ""} className={sel} aria-label="Staff member"><option value="">All staff</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.name ?? s.email}</option>)}</select>
        <select name="entity" defaultValue={f.entity ?? ""} className={sel} aria-label="Entity"><option value="">All entities</option>{entities.map((e) => <option key={e}>{e}</option>)}</select>
        <select name="action" defaultValue={f.action ?? ""} className={sel} aria-label="Action"><option value="">All actions</option>{actions.map((e) => <option key={e}>{e}</option>)}</select>
        <input type="date" name="from" defaultValue={f.from} className={sel} aria-label="From" />
        <input type="date" name="to" defaultValue={f.to} className={sel} aria-label="To" />
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
        <span className="ml-auto"><CsvButton filename="audit-log" headers={["When", "Staff", "Action", "Entity", "Entity id", "Summary"]} rows={rows.map((a) => [formatDateTime(a.at), who(a.actorId), a.action, a.entity, a.entityId ?? "", a.summary])} label="Export CSV" /></span>
      </form>
      {rows.length === 0 ? <EmptyState title="No log entries match" /> : (
        <Card className="gap-0 overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground"><tr>{["When", "Staff", "Action", "Entity", "Summary"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.slice(0, 300).map((a) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="px-4 py-2 whitespace-nowrap text-muted-foreground">{formatDateTime(a.at)}</td>
                  <td className="px-4 py-2">{who(a.actorId)}</td>
                  <td className="px-4 py-2 capitalize">{a.action}</td>
                  <td className="px-4 py-2">{a.entity}</td>
                  <td className="px-4 py-2">{a.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
