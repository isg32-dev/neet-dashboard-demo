"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PlanSlug } from "@/lib/access/features";
import { deleteApplicationsAction, duplicateApplicationAction, saveApplicationAction } from "@/lib/actions/admin";
import { APPLICATION_TYPE_LABEL, type ApplicationType, type Course } from "@/lib/data/types";
import { Check, EditorFooter, Field, fromLocalIst, Pills, PLAN_OPTIONS, sel, toLocalIst } from "./fields";
import { useRun } from "./use-run";

export type AppDraft = { id?: string; title: string; counselling: string; course: Course | "both"; type: ApplicationType; startsAt: string; endsAt: string | null; officialUrl: string | null; note: string; plans: PlanSlug[]; extended: boolean; published: boolean };

/** A13 editor. Status is automatic from the dates; "Extended" is a manual override with a new end date. */
export function ApplicationEditor({ initial, counsellings }: { initial: AppDraft; counsellings: { code: string; name: string }[] }) {
  const router = useRouter();
  const [a, setA] = useState(initial);
  const [notify, setNotify] = useState(!initial.id);
  const [pending, run] = useRun();
  const set = (p: Partial<AppDraft>) => setA({ ...a, ...p });
  const back = () => router.push("/admin/applications");
  return (
    <div className="flex flex-col gap-5">
      <Card className="gap-4 p-5">
        <Field label="Title"><Input value={a.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. MCC Round 2 registration & choice filling" /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Counselling"><select value={a.counselling} onChange={(e) => set({ counselling: e.target.value })} className={sel}>{counsellings.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></Field>
          <Field label="Course"><select value={a.course} onChange={(e) => set({ course: e.target.value as AppDraft["course"] })} className={sel}><option value="both">MBBS + BDS</option><option>MBBS</option><option>BDS</option></select></Field>
          <Field label="Type"><select value={a.type} onChange={(e) => set({ type: e.target.value as ApplicationType })} className={sel}>{Object.entries(APPLICATION_TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
          <Field label="Starts (IST)"><Input type="datetime-local" value={toLocalIst(a.startsAt)} onChange={(e) => set({ startsAt: fromLocalIst(e.target.value) ?? a.startsAt })} /></Field>
          <Field label="Ends (IST)" hint="Optional for results"><Input type="datetime-local" value={toLocalIst(a.endsAt)} onChange={(e) => set({ endsAt: fromLocalIst(e.target.value) })} /></Field>
          <Field label="Official link"><Input value={a.officialUrl ?? ""} onChange={(e) => set({ officialUrl: e.target.value || null })} placeholder="https://mcc.nic.in/…" /></Field>
        </div>
        <Field label="Note"><Textarea value={a.note} onChange={(e) => set({ note: e.target.value })} placeholder="e.g. Fee payment closes at 11:59 PM." /></Field>
        <Field label="Visible to plans"><Pills options={PLAN_OPTIONS} value={a.plans} onChange={(v) => set({ plans: v })} /></Field>
        <div className="flex flex-wrap gap-5">
          <Check label="Published" checked={a.published} onChange={(v) => set({ published: v })} />
          <Check label="Extended (notifies students who set Remind me)" checked={a.extended} onChange={(v) => set({ extended: v })} />
          {!a.id && <Check label="Notify on publish" checked={notify} onChange={setNotify} />}
        </div>
      </Card>
      <EditorFooter>
        {a.id && (
          <>
            <Button variant="ghost" className="mr-auto text-danger" disabled={pending} onClick={() => confirm("Delete this application?") && run(() => deleteApplicationsAction([a.id!]), back)}>Delete</Button>
            <Button variant="outline" disabled={pending} onClick={() => run(() => duplicateApplicationAction(a.id!), (r) => router.push(`/admin/applications?edit=${r.id}`))}>Duplicate</Button>
          </>
        )}
        <Button variant="outline" onClick={back}>Cancel</Button>
        <Button disabled={pending} onClick={() => run(() => saveApplicationAction(a), back)}>Save</Button>
      </EditorFooter>
    </div>
  );
}
