"use client";

import { Label } from "@/components/ui/label";
import type { PlanSlug } from "@/lib/access/features";
import { cn } from "@/lib/utils";

export const sel = "h-10 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm outline-none focus:border-brand";

export function Field({ label, children, className, hint }: { label: string; children: React.ReactNode; className?: string; hint?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label>{label}</Label>
      {children}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

/** Pill multi-select (counsellings, states, plans). */
export function Pills<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T[]; onChange: (v: T[]) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value])} className={cn("rounded-full border px-3 py-1 text-xs font-medium", on ? "border-brand bg-brand-soft text-brand" : "border-border text-muted-foreground hover:bg-surface-2")}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const PLAN_OPTIONS: { value: PlanSlug; label: string }[] = [{ value: "free", label: "Free" }, { value: "predictor", label: "Predictor" }, { value: "companion", label: "Companion" }];

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> {label}</label>;
}

/** "2027-07-20T10:00" (IST) for <input type="datetime-local"> and back. */
export const toLocalIst = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 5.5 * 3600000).toISOString().slice(0, 16) : "");
export const fromLocalIst = (v: string) => (v ? new Date(`${v}:00+05:30`).toISOString() : null);

/** Sticky footer for edit pages. */
export function EditorFooter({ children }: { children: React.ReactNode }) {
  return <div className="sticky bottom-3 z-10 flex flex-wrap justify-end gap-2 rounded-2xl border border-border bg-surface/95 p-3 shadow-pop backdrop-blur">{children}</div>;
}
