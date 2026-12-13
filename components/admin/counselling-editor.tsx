"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveCounsellingAction } from "@/lib/actions/admin";
import type { Counselling, Course } from "@/lib/data/types";
import { StatusChip } from "./status-chip";
import { useRun } from "./use-run";

function ListEditor<T extends Record<string, unknown>>({ title, items, onChange, blank, fields }: { title: string; items: T[]; onChange: (x: T[]) => void; blank: T; fields: { key: keyof T; label: string; kind?: "bool"; placeholder?: string }[] }) {
  const move = (i: number, d: number) => { const n = items.slice(); const [x] = n.splice(i, 1); n.splice(i + d, 0, x!); onChange(n); };
  return (
    <div className="flex flex-col gap-2">
      <Label>{title}</Label>
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-2">
          {fields.map((f) => f.kind === "bool" ? (
            <label key={String(f.key)} className="flex shrink-0 items-center gap-1.5 text-xs"><input type="checkbox" checked={!!it[f.key]} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: e.target.checked } : x)))} className="size-4 accent-[var(--color-brand)]" /> {f.label}</label>
          ) : (
            <Input key={String(f.key)} value={String(it[f.key] ?? "")} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x)))} placeholder={f.placeholder} aria-label={f.label} className="h-8" />
          ))}
          <Button size="sm" variant="ghost" aria-label="Up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
          <Button size="sm" variant="ghost" aria-label="Down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
          <Button size="sm" variant="ghost" aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 /></Button>
        </div>
      ))}
      <Button size="sm" variant="outline" className="self-start" onClick={() => onChange([...items, { ...blank }])}><Plus /> Add</Button>
    </div>
  );
}

/** A6: one card per counselling; Edit opens rounds, seat types and categories. */
export function CounsellingEditor({ initial, isNew }: { initial: Counselling; isNew?: boolean }) {
  const [c, setC] = useState(initial);
  const router = useRouter();
  const [open, setOpen] = useState(!!isNew);
  const [pending, run] = useRun();
  const set = (p: Partial<Counselling>) => setC({ ...c, ...p });
  if (!open)
    return (
      <Card className="flex-row flex-wrap items-center gap-4 p-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{c.name} <span className="text-sm font-normal text-muted-foreground">({c.code})</span></span>
          <span className="text-sm text-muted-foreground">{c.kind === "aiq" ? "All India" : `State · ${c.stateCode}`} · {c.rounds.length} rounds · {c.seatTypes.length} seat types · {c.categories.length} categories · {c.courses.join(", ")}</span>
        </div>
        <StatusChip status={c.active ? "active" : "draft"} label={c.active ? "Active" : "Inactive"} />
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Edit</Button>
      </Card>
    );
  return (
    <Card className="gap-5 p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2"><Label>Name</Label><Input value={c.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Gujarat State Quota" /></div>
        <div className="flex flex-col gap-2"><Label>Code</Label><Input value={c.code} disabled={!isNew} onChange={(e) => set({ code: e.target.value.toUpperCase().replace(/\s/g, "_") })} placeholder="e.g. GJ_STATE" /></div>
        <div className="flex flex-col gap-2"><Label>Short label</Label><Input value={c.short} onChange={(e) => set({ short: e.target.value })} placeholder="e.g. Gujarat" /></div>
        <div className="flex flex-col gap-2"><Label>Official website</Label><Input value={c.officialUrl ?? ""} onChange={(e) => set({ officialUrl: e.target.value || null })} placeholder="https://" /></div>
        <div className="flex flex-col gap-2"><Label>State code (state counsellings)</Label><Input value={c.stateCode ?? ""} onChange={(e) => set({ stateCode: e.target.value.toUpperCase() || null, kind: e.target.value ? "state" : "aiq" })} placeholder="e.g. GJ" /></div>
        <div className="flex flex-wrap items-end gap-4 pb-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={c.active} onChange={(e) => set({ active: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /> Active</label>
          {(["MBBS", "BDS"] as Course[]).map((k) => <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={c.courses.includes(k)} onChange={(e) => set({ courses: e.target.checked ? [...c.courses, k] : c.courses.filter((x) => x !== k) })} className="size-4 accent-[var(--color-brand)]" /> {k}</label>)}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <ListEditor title="Rounds (in order)" items={c.rounds.map((r) => ({ ...r }))} onChange={(rounds) => set({ rounds: rounds.map((r, i) => ({ ...r, order: i + 1 })) })} blank={{ code: "", name: "", isStray: false, order: 0 }} fields={[{ key: "code", label: "Code", placeholder: "R4" }, { key: "name", label: "Name", placeholder: "Round 4" }, { key: "isStray", label: "Stray", kind: "bool" }]} />
        <ListEditor title="Seat types / quotas" items={c.seatTypes.map((s) => ({ ...s }))} onChange={(seatTypes) => set({ seatTypes })} blank={{ code: "", name: "", requiresDomicile: false }} fields={[{ key: "code", label: "Code", placeholder: "GOVT" }, { key: "name", label: "Name", placeholder: "Govt quota" }, { key: "requiresDomicile", label: "Domicile", kind: "bool" }]} />
        <ListEditor title="Categories" items={c.categories.map((s) => ({ ...s }))} onChange={(categories) => set({ categories })} blank={{ code: "", name: "" }} fields={[{ key: "code", label: "Code", placeholder: "OBC-NCL" }, { key: "name", label: "Name", placeholder: "OBC (non-creamy layer)" }]} />
      </div>
      <div className="flex flex-col gap-2"><Label>Eligibility notes (shown under the counselling picker)</Label><Textarea value={c.note} onChange={(e) => set({ note: e.target.value })} placeholder="e.g. State quota seats need a domicile certificate." /></div>
      <div className="flex justify-end gap-2">
        {!isNew && <Button variant="outline" onClick={() => { setC(initial); setOpen(false); }}>Cancel</Button>}
        <Button disabled={pending} onClick={() => run(() => saveCounsellingAction({ ...c, rounds: c.rounds.filter((r) => r.code), seatTypes: c.seatTypes.filter((s) => s.code), categories: c.categories.filter((x) => x.code) }), () => (isNew ? router.push("/admin/counsellings") : setOpen(false)))}>{pending ? "Saving…" : "Save"}</Button>
      </div>
    </Card>
  );
}
