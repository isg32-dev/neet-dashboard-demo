"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { saveSettingsAction } from "@/lib/actions/admin";
import type { Settings } from "@/lib/data/types";
import { Check, Field } from "./fields";
import { useRun } from "./use-run";

export function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState(initial);
  const [pending, run] = useRun();
  const set = (p: Partial<Settings>) => setS({ ...s, ...p });
  const num = (v: string) => Number(v.replace(/\D/g, "")) || 0;
  return (
    <Card className="gap-5 p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Site name"><Input value={s.siteName} onChange={(e) => set({ siteName: e.target.value })} placeholder="NEET Companion" /></Field>
        <Field label="Support email"><Input type="email" value={s.supportEmail} onChange={(e) => set({ supportEmail: e.target.value })} placeholder="support@example.com" /></Field>
        <Field label="Support phone"><Input value={s.supportPhone} onChange={(e) => set({ supportPhone: e.target.value })} placeholder="+91 98xxx xxxxx" /></Field>
        <Field label="Current NEET year" hint="Sets defaults everywhere"><Input inputMode="numeric" value={s.neetYear} onChange={(e) => set({ neetYear: num(e.target.value) })} placeholder="2027" /></Field>
        <Field label="Daily digest send time (IST)"><Input type="time" value={s.digestTime} onChange={(e) => set({ digestTime: e.target.value })} /></Field>
        <Field label="Default plan validity (days)"><Input inputMode="numeric" value={s.defaultValidityDays} onChange={(e) => set({ defaultValidityDays: num(e.target.value) })} placeholder="365" /></Field>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border border-border p-4">
        <Check label="Show the maintenance banner on every page" checked={s.maintenance.on} onChange={(on) => set({ maintenance: { ...s.maintenance, on } })} />
        <Input value={s.maintenance.text} onChange={(e) => set({ maintenance: { ...s.maintenance, text: e.target.value } })} placeholder="e.g. Seat status is updating tonight, 11 PM to midnight." aria-label="Banner text" />
      </div>
      <Button className="self-start" disabled={pending} onClick={() => run(() => saveSettingsAction(s))}>{pending ? "Saving…" : "Save settings"}</Button>
    </Card>
  );
}
