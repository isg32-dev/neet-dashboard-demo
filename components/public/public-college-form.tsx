"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { selectClass } from "@/components/predictor/rank-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { publicCollegeCount, rankPredictAction } from "@/lib/actions/student";
import type { Course } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";
import type { Chance } from "@/lib/predictor/chance";
import { cn } from "@/lib/utils";

type C = { code: string; name: string; requiresDomicile: boolean; stateCode: string | null; categories: { code: string; name: string }[] };

const FAKE: Chance[] = ["good", "good", "may", "may", "tough", "tough"];

/** P3: inputs → real match count only → blurred preview + sign-up wall (no college names without login). */
export function PublicCollegeForm({ counsellings, states }: { counsellings: C[]; states: { code: string; name: string }[] }) {
  const [mode, setMode] = useState<"rank" | "score">("rank");
  const [value, setValue] = useState("");
  const [counselling, setCounselling] = useState(counsellings[0]?.code ?? "MCC_AIQ");
  const c = counsellings.find((x) => x.code === counselling);
  const [category, setCategory] = useState("GN");
  const [course, setCourse] = useState<Course>("MBBS");
  const [pwd, setPwd] = useState(false);
  const [domicile, setDomicile] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ total: number; rank: number; counts?: Record<Chance, number> } | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(value);
    if (mode === "score" && (!Number.isInteger(n) || n < 0 || n > 720)) return setError("Enter a score between 0 and 720");
    if (mode === "rank" && (!Number.isInteger(n) || n < 1 || n > 2500000)) return setError("Enter a rank between 1 and 25,00,000");
    setError(null);
    start(async () => {
      let rank = n;
      if (mode === "score") {
        const r = await rankPredictAction(n, null, pwd);
        if (!r.ok) return setError(r.error);
        rank = r.result.expected;
      }
      const cat = c?.categories.some((x) => x.code === category) ? category : "GN";
      const out = await publicCollegeCount({ rank, counselling, category: cat, course, pwd, domicile: domicile || null });
      if (!out) return setError("Could not count colleges for these inputs.");
      setRes({ total: out.good + out.may, rank, counts: out });
    });
  }

  const validCat = c?.categories.some((x) => x.code === category) ? category : "GN";
  const params = res ? new URLSearchParams({ rank: String(res.rank), counselling, category: validCat, course, pwd: pwd ? "1" : "0" }).toString() : "";
  return (
    <div className="flex flex-col gap-6">
      <Card className="gap-4 p-5">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-2">
            <div className="flex gap-1 rounded-xl bg-surface-2 p-1 text-xs font-medium" role="tablist">
              {(["rank", "score"] as const).map((m) => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn("flex-1 rounded-lg px-2 py-1 capitalize", mode === m ? "bg-surface shadow-card" : "text-muted-foreground")}>I know my {m}</button>)}
            </div>
            <Input inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))} placeholder={mode === "rank" ? "All India rank, e.g. 14250" : "NEET score, e.g. 612"} aria-label={mode === "rank" ? "All India rank" : "NEET score"} aria-invalid={!!error} />
          </div>
          <div className="flex flex-col gap-2"><Label htmlFor="pc-c">Counselling</Label><select id="pc-c" value={counselling} onChange={(e) => setCounselling(e.target.value)} className={selectClass}>{counsellings.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div>
          <div className="flex flex-col gap-2"><Label htmlFor="pc-co">Course</Label><select id="pc-co" value={course} onChange={(e) => setCourse(e.target.value as Course)} className={selectClass}><option>MBBS</option><option>BDS</option></select></div>
          <div className="flex flex-col gap-2"><Label htmlFor="pc-cat">Category</Label><select id="pc-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>{c?.categories.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div>
          <div className="flex flex-col gap-2"><Label htmlFor="pc-d">Domicile state {c?.stateCode ? "(needed for state quota)" : "(optional)"}</Label><select id="pc-d" value={domicile} onChange={(e) => setDomicile(e.target.value)} className={selectClass}><option value="">Not specified</option>{states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select></div>
          <div className="flex items-end gap-4">
            <label className="flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={pwd} onChange={(e) => setPwd(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> PwD</label>
            <Button type="submit" disabled={pending} className="flex-1">{pending ? "Counting…" : "Show my colleges"}</Button>
          </div>
          {error && <p className="text-sm text-danger sm:col-span-2 lg:col-span-3">{error}</p>}
        </form>
      </Card>

      {res && (
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
          <div aria-hidden className="pointer-events-none flex flex-col gap-2 p-5 blur-sm select-none">
            {FAKE.map((ch, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
                <span className="h-3 flex-1 rounded bg-surface-2" /><span className="h-3 w-20 rounded bg-surface-2" /><ChanceBadge chance={ch} />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 flex items-center justify-center bg-surface/40 p-4">
            <Card className="max-w-md items-center gap-3 p-6 text-center shadow-pop">
              <Lock className="size-6 text-brand" />
              <p className="text-lg font-semibold">{formatNumber(res.total)} colleges match {mode === "score" ? `your expected rank (~${formatNumber(res.rank)})` : "your rank"}.</p>
              <p className="text-sm text-muted-foreground">Good or May get chances. Sign up free to see which ones, plus the Tough list.</p>
              <div className="flex w-full flex-col gap-2">
                <Link href={`/signup?from=college&${params}`} className={buttonVariants()}>Sign up free</Link>
                <Link href={`/login?next=${encodeURIComponent(`/app/predictors/college?${params}`)}`} className="text-sm text-muted-foreground hover:text-fg">Already have an account? Log in</Link>
              </div>
            </Card>
          </div>
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        {([["good", "Your rank is well inside last years’ closing ranks."], ["may", "Close to the closing rank, or within a stray-round close."], ["tough", "Closed before your rank in recent years."]] as const).map(([ch, t]) => (
          <Card key={ch} className="gap-2 p-4"><ChanceBadge chance={ch} /><p className="text-sm text-muted-foreground">{t}</p></Card>
        ))}
      </section>
    </div>
  );
}
