"use client";

import { Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { AssignPlanDrawer } from "@/components/admin/assign-plan";
import { StatusChip } from "@/components/admin/status-chip";
import { useRun } from "@/components/admin/use-run";
import { actionsColumn, DataTable, selectColumn } from "@/components/shared/data-table/data-table";
import { createAppColumnHelper, useAppTable } from "@/components/shared/data-table/table-hook";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { sendEmailAction, setBlockedAction } from "@/lib/actions/admin";
import { formatDate, formatNumber } from "@/lib/format";

/** Plain, serialisable row the server page passes in (A2 columns). Dates are ISO strings. */
export type StudentRow = {
  id: string;
  name: string;
  email: string;
  plan: string;
  expiresAt: string | null;
  state: string | null;
  category: string | null;
  rank: number | null;
  method: string;
  blocked: boolean;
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
        {getValue()} {row.original.blocked && <StatusChip status="blocked" className="ml-1" />}
      </Link>
    ),
  }),
  h.accessor("email", { header: "Email", cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span> }),
  h.accessor("plan", { header: "Plan", cell: ({ getValue }) => <StatusChip status={getValue()} /> }),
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
const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";

export function StudentsTable({ rows, today, defaultEnd, now, states, templates }: { rows: StudentRow[]; today: string; defaultEnd: string; now: string; states: { code: string; name: string }[]; templates: { key: string; name: string }[] }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState({ plan: "", expiry: "", state: "", category: "", method: "", blocked: "" });
  const [tpl, setTpl] = useState(templates[0]?.key ?? "");
  const [pending, run] = useRun();
  const t = new Date(now).getTime();
  const data = useMemo(
    () =>
      rows.filter((r) => {
        const s = q.trim().toLowerCase();
        if (s && !`${r.name} ${r.email}`.toLowerCase().includes(s)) return false;
        if (f.plan && r.plan !== f.plan) return false;
        if (f.state && r.state !== f.state) return false;
        if (f.category && r.category !== f.category) return false;
        if (f.method && r.method !== f.method) return false;
        if (f.blocked && String(r.blocked) !== f.blocked) return false;
        if (f.expiry) {
          if (!r.expiresAt) return false;
          const left = (new Date(r.expiresAt).getTime() - t) / 86400000;
          if (f.expiry === "7" && !(left >= 0 && left <= 7)) return false;
          if (f.expiry === "30" && !(left >= 0 && left <= 30)) return false;
        }
        return true;
      }),
    [rows, q, f, t],
  );
  const table = useAppTable({ data, columns, initialState: { sorting: [{ id: "joinedAt", desc: true }] } });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <DataTable
      table={table}
      caption="Students"
      csvName="students"
      toolbar={
        <div className="flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className={`${sel} min-w-52 px-3`} aria-label="Search students" />
          <select value={f.plan} onChange={set("plan")} className={sel} aria-label="Plan"><option value="">All plans</option><option value="free">Free</option><option value="predictor">Predictor</option><option value="companion">Companion</option></select>
          <select value={f.expiry} onChange={set("expiry")} className={sel} aria-label="Expiry"><option value="">Any expiry</option><option value="7">Within 7 days</option><option value="30">Within 30 days</option></select>
          <select value={f.state} onChange={set("state")} className={sel} aria-label="Domicile"><option value="">All states</option>{states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select>
          <select value={f.category} onChange={set("category")} className={sel} aria-label="Category"><option value="">All categories</option>{["GN", "EWS", "OBC-NCL", "SC", "ST"].map((c) => <option key={c}>{c}</option>)}</select>
          <select value={f.method} onChange={set("method")} className={sel} aria-label="Sign-in method"><option value="">Any sign-in</option><option value="google">Google</option><option value="email">Email</option></select>
          <select value={f.blocked} onChange={set("blocked")} className={sel} aria-label="Status"><option value="">Active + blocked</option><option value="false">Active</option><option value="true">Blocked</option></select>
        </div>
      }
      bulkActions={(ids) => (
        <>
          <AssignPlanDrawer userIds={ids} today={today} defaultEnd={defaultEnd} trigger={<Button size="sm">Assign / extend plan</Button>} />
          <select value={tpl} onChange={(e) => setTpl(e.target.value)} className="h-8 rounded-lg border border-border-strong bg-surface px-2 text-xs text-fg" aria-label="Email template">
            {templates.map((t) => <option key={t.key} value={t.key}>{t.name}</option>)}
          </select>
          <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => sendEmailAction(ids, tpl))}>Send email</Button>
          <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setBlockedAction(ids, true), () => table.resetRowSelection(true))}>Block</Button>
        </>
      )}
      empty={<EmptyState icon={<Users />} title={rows.length ? "No students match these filters" : "No students yet"} description="Students appear here after they sign up." />}
    />
  );
}
