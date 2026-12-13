"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { setCompareAction } from "@/lib/actions/student";

export function RemoveColumn({ ids, id }: { ids: string[]; id: string }) {
  const router = useRouter();
  const [, start] = useTransition();
  const next = ids.filter((x) => x !== id);
  return (
    <button type="button" aria-label="Remove column" className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-surface-2" onClick={() => start(async () => { await setCompareAction(next); router.push(`/app/compare?ids=${next.join(",")}`); })}>
      <X className="size-4" />
    </button>
  );
}

export function AddColumn({ ids, options }: { ids: string[]; options: { id: string; name: string }[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  if (ids.length >= 4) return null;
  return (
    <select
      defaultValue=""
      aria-label="Add a college"
      className="h-9 w-full rounded-xl border border-dashed border-border-strong bg-surface px-2 text-sm"
      onChange={(e) => {
        const next = [...ids, e.target.value];
        start(async () => { await setCompareAction(next); router.push(`/app/compare?ids=${next.join(",")}`); });
      }}
    >
      <option value="" disabled>+ Add a college</option>
      {options.filter((o) => !ids.includes(o.id)).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  );
}

export function CompareToolbar() {
  const [diff, setDiff] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={diff} onChange={(e) => { setDiff(e.target.checked); document.querySelector("[data-compare]")?.toggleAttribute("data-diff", e.target.checked); }} className="size-4 accent-[var(--color-brand)]" />
        Highlight differences
      </label>
      <Button size="sm" variant="outline" onClick={() => { void navigator.clipboard?.writeText(window.location.href); toast.success("Link copied"); }}>Share link</Button>
    </div>
  );
}
