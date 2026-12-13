"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extendPlanAction, passwordResetAction, revokePlanAction, setBlockedAction, viewAsAction } from "@/lib/actions/admin";
import { useRun } from "./use-run";

export function HeaderActions({ id, blocked, method }: { id: string; blocked: boolean; method: string }) {
  const [pending, run] = useRun();
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => setBlockedAction([id], !blocked))}>{blocked ? "Unblock" : "Block"}</Button>
      {method === "email" && <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => passwordResetAction(id))}>Send password reset</Button>}
      <Button size="sm" variant="outline" onClick={() => void viewAsAction(id)}>View as this student</Button>
    </div>
  );
}

export function PlanActions({ id, hasPlan }: { id: string; hasPlan: boolean }) {
  const [pending, run] = useRun();
  const [revoking, setRevoking] = useState(false);
  const [reason, setReason] = useState("");
  if (!hasPlan) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {[7, 30].map((d) => <Button key={d} size="sm" variant="outline" disabled={pending} onClick={() => run(() => extendPlanAction(id, d))}>Extend {d} days</Button>)}
      {revoking ? (
        <span className="flex items-center gap-1.5">
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason, e.g. refund issued" className="h-8 w-52" autoFocus />
          <Button size="sm" variant="destructive" disabled={pending} onClick={() => run(() => revokePlanAction(id, reason), () => setRevoking(false))}>Revoke</Button>
        </span>
      ) : (
        <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRevoking(true)}>Revoke…</Button>
      )}
    </div>
  );
}
