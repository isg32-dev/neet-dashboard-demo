"use client";

import { useState, useTransition } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { savePredictorSettingsAction, testPredictorAction } from "@/lib/actions/admin";
import type { PredictorSettings } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";
import type { Chance } from "@/lib/predictor/chance";
import { useRun } from "./use-run";

type Test = Awaited<ReturnType<typeof testPredictorAction>>;

/** A11: A view · S edit. The test panel runs the draft settings without saving them. */
export function PredictorSettingsForm({ initial, canEdit, years, counsellings }: { initial: PredictorSettings; canEdit: boolean; years: number[]; counsellings: { code: string; name: string }[] }) {
  const [s, setS] = useState(initial);
  const [pending, run] = useRun();
  const [testing, startTest] = useTransition();
  const [t, setT] = useState({ rank: "14250", counselling: "MCC_AIQ", category: "GN", course: "MBBS" as "MBBS" | "BDS", pwd: false });
  const [result, setResult] = useState<Test | null>(null);
  const total = Object.values(s.yearWeights).reduce((a, b) => a + b, 0);
  const pct = (n: number) => Math.round(n * 100);
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
      <div className="flex flex-col gap-5">
        {!canEdit && <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm">View only. A super admin can change these.</p>}
        <Card className="gap-4 p-5">
          <h2 className="font-semibold">College predictor</h2>
          <Label>Year weights (must add up to 100%)</Label>
          <div className="grid grid-cols-3 gap-3">
            {years.map((y) => (
              <div key={y} className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{y}</span>
                <Input disabled={!canEdit} inputMode="numeric" value={pct(s.yearWeights[y] ?? 0)} onChange={(e) => setS({ ...s, yearWeights: { ...s.yearWeights, [y]: (Number(e.target.value.replace(/\D/g, "")) || 0) / 100 } })} aria-label={`Weight for ${y}`} />
              </div>
            ))}
          </div>
          <p className={`text-xs ${Math.abs(total - 1) > 0.001 ? "text-danger" : "text-muted-foreground"}`}>Total {pct(total)}%</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1"><Label>Good if rank ≤ X% of closing</Label><Input disabled={!canEdit} inputMode="numeric" value={s.goodPct} onChange={(e) => setS({ ...s, goodPct: Number(e.target.value.replace(/\D/g, "")) || 0 })} placeholder="90" /></div>
            <div className="flex flex-col gap-1"><Label>May get up to Y%</Label><Input disabled={!canEdit} inputMode="numeric" value={s.mayPct} onChange={(e) => setS({ ...s, mayPct: Number(e.target.value.replace(/\D/g, "")) || 0 })} placeholder="115" /></div>
          </div>
          <p className="text-xs text-muted-foreground">A rank within a stray-round closing rank also counts as May get. Everything else is Tough.</p>
        </Card>
        <Card className="gap-4 p-5">
          <h2 className="font-semibold">Rank predictor</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1"><Label>± margin (ranks)</Label><Input disabled={!canEdit} inputMode="numeric" value={s.rankMargin} onChange={(e) => setS({ ...s, rankMargin: Number(e.target.value.replace(/\D/g, "")) || 0 })} placeholder="1500" /></div>
            <div className="flex flex-col gap-1"><Label>Expected candidates this year</Label><Input disabled={!canEdit} inputMode="numeric" value={s.expectedCandidates ?? ""} onChange={(e) => setS({ ...s, expectedCandidates: Number(e.target.value.replace(/\D/g, "")) || null })} placeholder="e.g. 2300000" /></div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {years.map((y) => <label key={y} className="flex items-center gap-2"><input type="checkbox" disabled={!canEdit} checked={s.rankYears.includes(y)} onChange={(e) => setS({ ...s, rankYears: e.target.checked ? [...s.rankYears, y].sort() : s.rankYears.filter((x) => x !== y) })} className="size-4 accent-[var(--color-brand)]" /> Use {y}</label>)}
          </div>
          <div className="flex flex-col gap-1"><Label>Disclaimer under results</Label><Textarea disabled={!canEdit} value={s.disclaimer} onChange={(e) => setS({ ...s, disclaimer: e.target.value })} placeholder="Predictions are estimates…" /></div>
        </Card>
        {canEdit && <Button className="self-start" disabled={pending} onClick={() => run(() => savePredictorSettingsAction(s))}>{pending ? "Saving…" : "Save settings"}</Button>}
      </div>

      <Card className="h-fit gap-4 p-5">
        <h2 className="font-semibold">Test panel</h2>
        <p className="text-sm text-muted-foreground">Runs the college predictor with the settings on the left (saved vs draft).</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1"><Label>Rank</Label><Input inputMode="numeric" value={t.rank} onChange={(e) => setT({ ...t, rank: e.target.value.replace(/\D/g, "") })} placeholder="14250" /></div>
          <div className="flex flex-col gap-1"><Label>Counselling</Label><select value={t.counselling} onChange={(e) => setT({ ...t, counselling: e.target.value })} className={selectClass}>{counsellings.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></div>
          <div className="flex flex-col gap-1"><Label>Category</Label><select value={t.category} onChange={(e) => setT({ ...t, category: e.target.value })} className={selectClass}>{["GN", "EWS", "OBC-NCL", "SC", "ST"].map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="flex flex-col gap-1"><Label>Course</Label><select value={t.course} onChange={(e) => setT({ ...t, course: e.target.value as "MBBS" | "BDS" })} className={selectClass}><option>MBBS</option><option>BDS</option></select></div>
        </div>
        <Button variant="outline" className="self-start" disabled={testing || !t.rank} onClick={() => startTest(async () => setResult(await testPredictorAction({ rank: Number(t.rank), counselling: t.counselling, category: t.category, course: t.course, pwd: t.pwd, domicile: null }, s)))}>{testing ? "Running…" : "Run test"}</Button>
        {result && (
          <div className="flex flex-col gap-3">
            <table className="text-sm">
              <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-medium" />{(["good", "may", "tough"] as Chance[]).map((c) => <th key={c} className="py-1 font-medium"><ChanceBadge chance={c} /></th>)}</tr></thead>
              <tbody>
                <tr><td className="py-1 text-muted-foreground">Saved</td>{(["good", "may", "tough"] as Chance[]).map((c) => <td key={c} className="py-1 tabular-nums">{result.current[c]}</td>)}</tr>
                <tr className="font-semibold"><td className="py-1">Draft</td>{(["good", "may", "tough"] as Chance[]).map((c) => <td key={c} className="py-1 tabular-nums">{result.draft[c]}</td>)}</tr>
              </tbody>
            </table>
            <ul className="flex flex-col gap-1.5 text-sm">
              {result.sample.map((r) => (
                <li key={r.name + r.seatType} className="flex items-center gap-2">
                  <span className="flex-1 truncate">{r.name} <span className="text-xs text-muted-foreground">· {r.seatType} · {formatNumber(r.closing)}</span></span>
                  {r.before && r.before !== r.chance && <><ChanceBadge chance={r.before} className="opacity-60" />→</>}
                  <ChanceBadge chance={r.chance} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
}
