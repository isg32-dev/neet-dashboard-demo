"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { selectClass } from "@/components/predictor/rank-form";

type Opt = { code: string; name: string };
type C = { code: string; name: string; rounds: Opt[]; seatTypes: Opt[]; categories: Opt[] };

/** S4 cutoff explorer filters. Changing a filter resets the ones after it; Apply writes the URL. */
export function ExplorerFilters({ counsellings, value, hasRank }: { counsellings: C[]; value: { counselling: string; round: string; seatType: string; category: string; pwd: boolean; mine: boolean }; hasRank: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [v, setV] = useState(value);
  const c = counsellings.find((x) => x.code === v.counselling)!;
  const sel = (label: string, key: "counselling" | "round" | "seatType" | "category", opts: Opt[], reset: Partial<typeof v> = {}) => (
    <label className="flex min-w-36 flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
      {label}
      <select value={v[key]} onChange={(e) => setV({ ...v, ...reset, [key]: e.target.value })} className={selectClass}>
        {opts.map((o) => <option key={o.code} value={o.code}>{o.name}</option>)}
      </select>
    </label>
  );
  const nextC = (code: string) => counsellings.find((x) => x.code === code)!;
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-surface p-4">
      <label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs font-medium text-muted-foreground">
        Counselling
        <select
          value={v.counselling}
          onChange={(e) => {
            const n = nextC(e.target.value);
            setV({ ...v, counselling: n.code, round: n.rounds[0]!.code, seatType: n.seatTypes[0]!.code, category: n.categories.some((x) => x.code === v.category) ? v.category : n.categories[0]!.code });
          }}
          className={selectClass}
        >
          {counsellings.map((o) => <option key={o.code} value={o.code}>{o.name}</option>)}
        </select>
      </label>
      {sel("Round", "round", c.rounds)}
      {sel("Seat type / quota", "seatType", c.seatTypes)}
      <label className="flex h-10 items-center gap-2 text-sm">
        <input type="checkbox" checked={v.pwd} onChange={(e) => setV({ ...v, pwd: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /> PwD
      </label>
      {sel("Category", "category", c.categories)}
      {hasRank && (
        <label className="flex h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={v.mine} onChange={(e) => setV({ ...v, mine: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /> Only where I have a chance
        </label>
      )}
      <Button
        onClick={() => {
          const p = new URLSearchParams(params);
          p.set("counselling", v.counselling);
          p.set("round", v.round);
          p.set("seatType", v.seatType);
          p.set("category", v.category);
          if (v.pwd) p.set("pwd", "1");
          else p.delete("pwd");
          if (v.mine) p.set("mine", "1");
          else p.delete("mine");
          p.delete("page");
          router.push(`/app/seat-status?${p}`, { scroll: false });
        }}
      >
        Apply
      </Button>
    </div>
  );
}
