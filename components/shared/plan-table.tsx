import { Check, Minus } from "lucide-react";

import { FEATURES, type Feature, type Grant, type PlanSlug } from "@/lib/access/features";
import type { PlanInfo } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const LIMIT_TEXT: Record<string, string> = { top5: "Top 5 per group", all: "Full", aiq_only: "All India only", basic: "Basic", full: "Full", samples: "Free samples", free_only: "Free videos" };

/** P4 / S14 plan comparison. Rows come from the live feature grants (A4), so edits show up here. */
export function PlanTable({ plans, grants, highlight, current }: { plans: PlanInfo[]; grants: Record<PlanSlug, Record<Feature, Grant>>; highlight?: PlanSlug; current?: PlanSlug }) {
  const shown = plans.filter((p) => p.visible);
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr>
            <th className="w-2/5 px-4 py-4 text-left text-xs font-medium text-muted-foreground">Feature</th>
            {shown.map((p) => (
              <th key={p.slug} className={cn("px-4 py-4 text-left align-top", p.slug === highlight && "bg-brand-soft")}>
                <span className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-base font-semibold">
                    {p.name}
                    {p.slug === current && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">Your plan</span>}
                  </span>
                  <span className="text-lg font-bold">{p.displayPrice ?? (p.slug === "free" ? "₹0" : "[PRICE]")}</span>
                  <span className="text-xs font-normal text-muted-foreground">{p.validity}</span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(Object.keys(FEATURES) as Feature[]).map((f) => (
            <tr key={f} className="border-t border-border">
              <td className="px-4 py-2.5">{FEATURES[f].label}</td>
              {shown.map((p) => {
                const g = grants[p.slug][f];
                return (
                  <td key={p.slug} className={cn("px-4 py-2.5", p.slug === highlight && "bg-brand-soft/60")}>
                    {!g.enabled ? <Minus className="size-4 text-subtle" aria-label="Not included" /> : g.limit && g.limit !== "all" && g.limit !== "full" ? <span className="text-xs text-muted-foreground">{LIMIT_TEXT[g.limit] ?? g.limit}</span> : <Check className="size-4 text-success" aria-label="Included" />}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
