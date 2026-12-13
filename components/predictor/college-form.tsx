"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { collegePredictAction } from "@/lib/actions/student";
import type { CollegeInputs } from "@/lib/data/types";
import { selectClass } from "./rank-form";

export type CounsellingOption = { code: string; name: string; locked: boolean; categories: { code: string; name: string }[] };

/** S2 college predictor inputs. Submitting saves to history, then puts the inputs in the URL. */
export function CollegeForm({ initial, counsellings, domicile }: { initial: Partial<CollegeInputs>; counsellings: CounsellingOption[]; domicile: string | null }) {
  const router = useRouter();
  const [rank, setRank] = useState(initial.rank ? String(initial.rank) : "");
  const [counselling, setCounselling] = useState(initial.counselling ?? "MCC_AIQ");
  const cats = counsellings.find((c) => c.code === counselling)?.categories ?? [];
  const [category, setCategory] = useState(initial.category ?? "GN");
  const [course, setCourse] = useState(initial.course ?? "MBBS");
  const [pwd, setPwd] = useState(!!initial.pwd);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const sel = counsellings.find((c) => c.code === counselling);

  return (
    <Card className="gap-4 p-5">
      <form
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.4fr_1fr_0.8fr_auto_auto] lg:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const r = Number(rank);
          if (!Number.isInteger(r) || r < 1 || r > 2500000) return setError("Enter a rank between 1 and 25,00,000");
          if (sel?.locked) return setError("State counsellings are part of the Predictor plan.");
          setError(null);
          const cat = cats.some((c) => c.code === category) ? category : "GN";
          start(async () => {
            const res = await collegePredictAction({ rank: r, counselling, category: cat, course, pwd, domicile });
            if (!res.ok) return setError(res.error);
            toast.success("Saved to your prediction history");
            router.push(`/app/predictors/college?rank=${r}&counselling=${counselling}&category=${encodeURIComponent(cat)}&course=${course}${pwd ? "&pwd=1" : ""}`, { scroll: false });
          });
        }}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="rank">All India Rank</Label>
          <Input id="rank" inputMode="numeric" value={rank} onChange={(e) => setRank(e.target.value.replace(/\D/g, ""))} placeholder="e.g. 14250" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="counselling">Counselling</Label>
          <select id="counselling" value={counselling} onChange={(e) => setCounselling(e.target.value)} className={selectClass}>
            {counsellings.map((c) => <option key={c.code} value={c.code}>{c.name}{c.locked ? " (Predictor plan)" : ""}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="category">Category</Label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
            {cats.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="course">Course</Label>
          <select id="course" value={course} onChange={(e) => setCourse(e.target.value as "MBBS" | "BDS")} className={selectClass}>
            <option>MBBS</option>
            <option>BDS</option>
          </select>
        </div>
        <label className="flex h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={pwd} onChange={(e) => setPwd(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> PwD
        </label>
        <Button type="submit" disabled={pending}>{pending ? "Predicting…" : "Predict colleges"}</Button>
      </form>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {sel?.locked && !error && <p className="text-sm text-muted-foreground">Free plan covers MCC All India Quota. <a href="/app/plan?highlight=predictor" className="font-medium text-brand">See plans</a></p>}
    </Card>
  );
}
