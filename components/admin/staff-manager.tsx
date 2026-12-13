"use client";

import { useState } from "react";

import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { inviteStaffAction, updateStaffAction } from "@/lib/actions/admin";
import type { Role } from "@/lib/data/types";
import { StatusChip } from "./status-chip";
import { useRun } from "./use-run";

type Row = { id: string; name: string; email: string; role: Role; blocked: boolean; lastActive: string; me: boolean };

export function StaffManager({ rows, canEdit }: { rows: Row[]; canEdit: boolean }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("admin");
  const [pending, run] = useRun();
  return (
    <div className="flex flex-col gap-5">
      {canEdit && (
        <Card className="gap-3 p-5">
          <h2 className="text-sm font-semibold">Invite staff</h2>
          <div className="flex flex-wrap gap-2">
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="max-w-xs" aria-label="Email" />
            <select value={role} onChange={(e) => setRole(e.target.value as Role)} className={`${selectClass} w-40`} aria-label="Role"><option value="admin">Admin</option><option value="super_admin">Super admin</option></select>
            <Button disabled={pending || !email} onClick={() => run(() => inviteStaffAction(email, role), () => setEmail(""))}>Send invite</Button>
          </div>
          <p className="text-xs text-muted-foreground">They sign in with Google or email using this address.</p>
        </Card>
      )}
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground"><tr>{["Name", "Email", "Role", "Last active", "Status", ""].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="px-4 py-2.5 font-medium">{r.name}{r.me && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{r.email}</td>
                <td className="px-4 py-2.5">
                  {canEdit && !r.me ? (
                    <select defaultValue={r.role} onChange={(e) => run(() => updateStaffAction(r.id, { role: e.target.value as Role }))} className="h-8 rounded-lg border border-border-strong bg-surface px-2 text-sm" aria-label={`Role for ${r.name}`}>
                      <option value="admin">Admin</option><option value="super_admin">Super admin</option><option value="student">Remove staff access</option>
                    </select>
                  ) : r.role === "super_admin" ? "Super admin" : "Admin"}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{r.lastActive}</td>
                <td className="px-4 py-2.5"><StatusChip status={r.blocked ? "blocked" : "active"} label={r.blocked ? "Deactivated" : "Active"} /></td>
                <td className="px-4 py-2.5 text-right">{canEdit && !r.me && <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => updateStaffAction(r.id, { blocked: !r.blocked }))}>{r.blocked ? "Reactivate" : "Deactivate"}</Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
