"use client";

import { ChevronDown, Share2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rankPredictAction } from "@/lib/actions/student";
import type { RankResult } from "@/lib/data/predictor";
import { formatNumber } from "@/lib/format";

const CATS = [["", "Not specified"], ["GN", "General"], ["EWS", "EWS"], ["OBC-NCL", "OBC-NCL"], ["SC", "SC"], ["ST", "ST"]] as const;
export const selectClass = "h-10 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm outline-none focus:border-brand";

/** P2 / S2 rank predictor form + result card (04 §6.1). */
export function RankForm({
  initial,
  signedIn,
  inApp,
  disabledText,
  initialResult,
}: {
  initial: { score?: number; category?: string; pwd?: boolean };
  signedIn: boolean;
  inApp?: boolean;
  disabledText?: string;
  /** Server-computed result for ?score= links (landing quick box, shared links). */
  initialResult?: RankResult | null;
}) {
  const [score, setScore] = useState(initial.score != null ? String(initial.score) : "");
  const [category, setCategory] = useState(initial.category ?? "");
  const [pwd, setPwd] = useState(!!initial.pwd);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RankResult | null>(initialResult ?? null);
  const [pending, start] = useTransition();
  const resultRef = useRef<HTMLDivElement>(null);

  function predict(s = score) {
    const n = Number(s);
    if (s.trim() === "" || !Number.isInteger(n) || n < 0 || n > 720) return setError("Enter a score between 0 and 720");
    setError(null);
    start(async () => {
      const r = await rankPredictAction(n, category || null, pwd);
      if (!r.ok) return setError(r.error);
      setResult(r.result);
      if (inApp) toast.success("Saved to your prediction history");
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    });
  }


  const mid = result ? Math.round((result.low + result.high) / 2) : null;
  return (
    <div className="flex flex-col gap-5">
      <Card className="gap-4 p-5">
        <form
          className="grid gap-4 sm:grid-cols-[1.2fr_1fr_auto_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            predict();
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="score">NEET score (0–720)</Label>
            <Input id="score" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value.replace(/[^\d]/g, ""))} placeholder="e.g. 612" aria-invalid={!!error} disabled={!!disabledText} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="category">Category (optional)</Label>
            <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass} disabled={!!disabledText}>
              {CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <label className="flex h-10 items-center gap-2 text-sm">
            <input type="checkbox" checked={pwd} onChange={(e) => setPwd(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> PwD
          </label>
          <Button type="submit" disabled={pending || !!disabledText}>{pending ? "Predicting…" : "Predict"}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {disabledText && <p className="text-sm text-muted-foreground">{disabledText}</p>}
      </Card>

      {result && (
        <div ref={resultRef} className="scroll-mt-24">
          <Card className="gap-4 p-5">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Expected All India Rank</span>
              <span className="text-4xl font-bold tracking-tight tabular-nums">{formatNumber(result.low)} – {formatNumber(result.high)}</span>
              <span className="text-sm text-muted-foreground">
                {result.percentile != null && <>Expected percentile ~{result.percentile}</>}
                {result.category && <> · {category} category rank {formatNumber(result.category.low)} – {formatNumber(result.category.high)}</>}
              </span>
            </div>
            <details className="group rounded-xl border border-border px-3 py-2">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                How we calculated this <ChevronDown className="size-4 transition group-open:rotate-180" />
              </summary>
              <table className="mt-2 w-full text-sm">
                <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-medium">Year</th><th className="py-1 font-medium">Rank for score {score}</th></tr></thead>
                <tbody>
                  {result.byYear.map((y) => (
                    <tr key={y.year} className="border-t border-border"><td className="py-1.5">{y.year}</td><td className="py-1.5 tabular-nums">{y.rank != null ? formatNumber(y.rank) : "No data"}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-muted-foreground">Weighted across years (latest counts most), then ± a margin. Demo data.</p>
            </details>
            <p className="rounded-xl bg-info-soft px-3 py-2 text-sm text-info">Ranks can shift ±10% depending on this year’s total candidates.</p>
            <div className="flex flex-col gap-3 rounded-xl bg-brand-soft p-4 sm:flex-row sm:items-center">
              <span className="flex-1 text-sm font-medium">See which colleges you can get at this rank.</span>
              {signedIn ? (
                <Link href={`/app/predictors/college?rank=${mid}${category ? `&category=${encodeURIComponent(category)}` : ""}`} className={buttonVariants({ size: "sm" })}>
                  {inApp ? "Use this rank for college prediction" : "See my colleges"}
                </Link>
              ) : (
                <Link href={`/signup?from=rank&score=${score}`} className={buttonVariants({ size: "sm" })}>Sign up free</Link>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void navigator.clipboard?.writeText(`${window.location.origin}/rank-predictor?score=${score}`);
                  toast.success("Link copied (it only contains the score)");
                }}
              >
                <Share2 /> Share
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
