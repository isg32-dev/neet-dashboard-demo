"use client";

import { useTransition } from "react";

import type { PlanSlug } from "@/lib/access/features";
import { setDemoPlan, switchPersona } from "@/lib/actions/session";
import { cn } from "@/lib/utils";

export function DemoSwitcher({ personas, current, plan }: { personas: { id: string; label: string }[]; current: string; plan: PlanSlug | null }) {
  const [pending, start] = useTransition();
  return (
    <span className={cn("flex flex-wrap items-center gap-2", pending && "opacity-60")}>
      <label className="flex items-center gap-1">
        View as
        <select
          value={personas.some((p) => p.id === current) ? current : ""}
          onChange={(e) => start(() => switchPersona(e.target.value))}
          className="rounded-md border border-warn/40 bg-surface px-1.5 py-0.5 text-xs text-fg"
        >
          {!personas.some((p) => p.id === current) && <option value="">Your demo account</option>}
          {personas.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </label>
      {plan && (
        <span className="flex items-center gap-1">
          Plan
          {(["free", "predictor", "companion"] as const).map((p) => (
            <button key={p} type="button" onClick={() => start(() => setDemoPlan(p))} className={cn("rounded-md border border-warn/40 px-1.5 py-0.5 capitalize", plan === p ? "bg-warn text-white" : "bg-surface text-fg")}>
              {p}
            </button>
          ))}
        </span>
      )}
    </span>
  );
}
