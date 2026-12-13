"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dismissRequestAction, setMessageHandledAction } from "@/lib/actions/admin";
import { useRun } from "./use-run";

export function DismissRequest({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, run] = useRun();
  if (!open) return <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>Dismiss</Button>;
  return (
    <span className="flex items-center gap-1.5">
      <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason, e.g. duplicate" className="h-8 w-44" autoFocus />
      <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => dismissRequestAction(id, reason))}>OK</Button>
    </span>
  );
}

export function HandledToggle({ id, handled }: { id: string; handled: boolean }) {
  const [pending, run] = useRun();
  return <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => setMessageHandledAction(id, !handled))}>{handled ? "Reopen" : "Mark handled"}</Button>;
}
