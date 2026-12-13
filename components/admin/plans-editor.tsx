"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FEATURES, type Feature, type Grant, type PlanSlug } from "@/lib/access/features";
import { savePlansAction } from "@/lib/actions/admin";
import type { PlanInfo } from "@/lib/data/types";
import { useRun } from "./use-run";

type Grants = Record<PlanSlug, Record<Feature, Grant>>;
const LIMIT_LABEL: Record<string, string> = { top5: "Top 5 per group", all: "All", aiq_only: "AIQ only", basic: "Basic", full: "Full", samples: "Free samples", free_only: "Free videos only" };
const describe = (g: Grant) => (!g.enabled ? "off" : g.limit ? LIMIT_LABEL[g.limit] ?? g.limit : "on");

/** A4: plans table + feature access matrix. A = view only, S = edit; Save confirms the list of changes. */
export function PlansEditor({ plans: p0, grants: g0, canEdit }: { plans: PlanInfo[]; grants: Grants; canEdit: boolean }) {
  const [plans, setPlans] = useState(p0);
  const [grants, setGrants] = useState(g0);
  const [confirm, setConfirm] = useState(false);
  const [pending, run] = useRun();
  const changes: string[] = [];
  for (const p of plans) {
    const o = p0.find((x) => x.slug === p.slug)!;
    for (const k of ["name", "description", "displayPrice", "validity", "visible"] as const) if (o[k] !== p[k]) changes.push(`${p.name}: ${k} → ${String(p[k] ?? "—")}`);
    if (o.bullets.join("|") !== p.bullets.join("|")) changes.push(`${p.name}: pricing bullets edited`);
    for (const f of Object.keys(FEATURES) as Feature[]) {
      const a = describe(g0[p.slug][f]);
      const b = describe(grants[p.slug][f]);
      if (a !== b) changes.push(`${p.name} ${b === "off" ? "loses" : "gets"}: ${FEATURES[f].label}${b !== "off" && b !== "on" ? ` (${b})` : ""}`);
    }
  }
  const setPlan = (slug: PlanSlug, patch: Partial<PlanInfo>) => setPlans(plans.map((x) => (x.slug === slug ? { ...x, ...patch } : x)));
  const setGrant = (slug: PlanSlug, f: Feature, g: Grant) => setGrants({ ...grants, [slug]: { ...grants[slug], [f]: g } });

  return (
    <div className="flex flex-col gap-5">
      {!canEdit && <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm">View only. A super admin can change plans and access.</p>}
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.slug} className="gap-3 p-4">
            <Input disabled={!canEdit} value={p.name} onChange={(e) => setPlan(p.slug, { name: e.target.value })} className="font-semibold" aria-label="Plan name" placeholder="e.g. Predictor" />
            <Textarea disabled={!canEdit} value={p.description} onChange={(e) => setPlan(p.slug, { description: e.target.value })} aria-label="Short description" placeholder="One line shown on the pricing card" className="min-h-16" />
            <div className="grid grid-cols-2 gap-2">
              <Input disabled={!canEdit || p.slug === "free"} value={p.displayPrice ?? ""} onChange={(e) => setPlan(p.slug, { displayPrice: e.target.value || null })} placeholder="[PRICE] e.g. ₹999" aria-label="Display price" />
              <Input disabled={!canEdit} value={p.validity} onChange={(e) => setPlan(p.slug, { validity: e.target.value })} placeholder="e.g. Till 31 Dec 2027" aria-label="Validity" />
            </div>
            <Textarea disabled={!canEdit} value={p.bullets.join("\n")} onChange={(e) => setPlan(p.slug, { bullets: e.target.value.split("\n") })} aria-label="Pricing bullets (one per line)" placeholder="One bullet per line" className="min-h-24 text-sm" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={!canEdit} checked={p.visible} onChange={(e) => setPlan(p.slug, { visible: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /> Visible on the pricing page</label>
          </Card>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground"><tr><th className="px-4 py-2.5 font-medium">Feature</th>{plans.map((p) => <th key={p.slug} className="px-4 py-2.5 font-medium">{p.name}</th>)}</tr></thead>
          <tbody>
            {(Object.keys(FEATURES) as Feature[]).map((f) => {
              const limits = "limits" in FEATURES[f] ? (FEATURES[f] as { limits: readonly string[] }).limits : null;
              return (
                <tr key={f} className="border-t border-border">
                  <td className="px-4 py-2.5">{FEATURES[f].label}</td>
                  {plans.map((p) => {
                    const g = grants[p.slug][f];
                    return (
                      <td key={p.slug} className="px-4 py-2.5">
                        <span className="flex items-center gap-2">
                          <input type="checkbox" disabled={!canEdit} checked={g.enabled} onChange={(e) => setGrant(p.slug, f, { enabled: e.target.checked, limit: e.target.checked ? g.limit ?? limits?.[0] ?? null : g.limit })} className="size-4 accent-[var(--color-brand)]" aria-label={`${FEATURES[f].label} for ${p.name}`} />
                          {limits && g.enabled && (
                            <select disabled={!canEdit} value={g.limit ?? ""} onChange={(e) => setGrant(p.slug, f, { enabled: true, limit: e.target.value })} className="h-7 rounded-md border border-border-strong bg-surface px-1.5 text-xs">
                              {limits.map((l) => <option key={l} value={l}>{LIMIT_LABEL[l] ?? l}</option>)}
                            </select>
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {canEdit && (
        <div className="sticky bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface/95 p-3 shadow-pop backdrop-blur">
          <span className="text-sm text-muted-foreground">{changes.length ? `${changes.length} unsaved change${changes.length > 1 ? "s" : ""}` : "No changes"}</span>
          <span className="flex gap-2">
            <Button variant="outline" disabled={!changes.length} onClick={() => { setPlans(p0); setGrants(g0); }}>Reset</Button>
            <Button disabled={!changes.length} onClick={() => setConfirm(true)}>Save</Button>
          </span>
        </div>
      )}
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save these changes?</DialogTitle>
            <DialogDescription>They apply to everyone on these plans straight away.</DialogDescription>
          </DialogHeader>
          <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto text-sm">{changes.map((c) => <li key={c}>• {c}</li>)}</ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button disabled={pending} onClick={() => run(() => savePlansAction(plans.map((p) => ({ ...p, bullets: p.bullets.filter(Boolean) })), grants), () => setConfirm(false))}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
