"use client";

import { useState, useTransition } from "react";

import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeOnboarding } from "@/lib/actions/student";
import type { Profile } from "@/lib/data/types";

type Opt = { code: string; name: string };
const STEPS = ["About your NEET", "Eligibility", "Preferences"];

/** S0: 3-step wizard. If there's a score but no rank, the server estimates the rank ("estimated"). */
export function OnboardingWizard({ initial, states, counsellings, canSkip, next: after }: { initial: Partial<Profile>; states: Opt[]; counsellings: Opt[]; canSkip: boolean; next?: string }) {
  const [step, setStep] = useState(0);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [noScore, setNoScore] = useState(initial.score == null);
  const [noRank, setNoRank] = useState(initial.rank == null);
  const [d, setD] = useState({
    neetYear: initial.neetYear ?? 2027,
    score: initial.score ?? null,
    rank: initial.rank ?? null,
    course: initial.course ?? "MBBS",
    category: initial.category ?? "GN",
    pwd: initial.pwd ?? false,
    domicile: initial.domicile ?? null,
    gender: initial.gender ?? null,
    preferredCounsellings: initial.preferredCounsellings?.length ? initial.preferredCounsellings : ["MCC_AIQ"],
    alerts: initial.alerts ?? "instant",
  } as Partial<Profile> & { preferredCounsellings: string[] });
  const set = (p: Partial<typeof d>) => setD({ ...d, ...p });
  const num = (s: string) => (s === "" ? null : Number(s.replace(/\D/g, "")));
  const next = () => {
    if (step === 0 && !noScore && (d.score == null || d.score > 720)) return setError("Enter a score between 0 and 720, or tick “I don’t know yet”.");
    if (step === 1 && !d.domicile) return setError("Choose your domicile state.");
    setError(null);
    if (step < 2) setStep(step + 1);
    else start(() => completeOnboarding({ ...d, score: noScore ? null : d.score, rank: noRank ? null : d.rank }, false, after));
  };

  return (
    <Card className="mx-auto w-full max-w-2xl gap-6 p-6">
      <div className="flex flex-col gap-3">
        <div className="flex justify-between text-xs text-muted-foreground"><span>Step {step + 1} of 3</span><span>{STEPS[step]}</span></div>
        <div className="h-1.5 rounded-full bg-surface-2"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
        <h1 className="text-xl font-semibold">{STEPS[step]}</h1>
      </div>

      {step === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2"><Label htmlFor="y">NEET year</Label><Input id="y" inputMode="numeric" value={d.neetYear} onChange={(e) => set({ neetYear: Number(e.target.value.replace(/\D/g, "")) })} placeholder="2027" /></div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="course">Course interest</Label>
            <select id="course" value={d.course} onChange={(e) => set({ course: e.target.value as Profile["course"] })} className={selectClass}><option value="MBBS">MBBS</option><option value="BDS">BDS</option><option value="both">Both</option></select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="s">NEET score</Label>
            <Input id="s" inputMode="numeric" disabled={noScore} value={d.score ?? ""} onChange={(e) => set({ score: num(e.target.value) })} placeholder="e.g. 612" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={noScore} onChange={(e) => setNoScore(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> I don’t know yet</label>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="r">All India Rank (optional)</Label>
            <Input id="r" inputMode="numeric" disabled={noRank} value={d.rank ?? ""} onChange={(e) => set({ rank: num(e.target.value) })} placeholder="e.g. 14250" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={noRank} onChange={(e) => setNoRank(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> Not out yet</label>
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2"><Label htmlFor="c">Category</Label><select id="c" value={d.category} onChange={(e) => set({ category: e.target.value })} className={selectClass}>{[["GN", "General"], ["EWS", "EWS"], ["OBC-NCL", "OBC-NCL"], ["SC", "SC"], ["ST", "ST"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          <div className="flex flex-col gap-2"><Label htmlFor="p">PwD</Label><select id="p" value={d.pwd ? "1" : "0"} onChange={(e) => set({ pwd: e.target.value === "1" })} className={selectClass}><option value="0">No</option><option value="1">Yes</option></select></div>
          <div className="flex flex-col gap-2"><Label htmlFor="dm">Domicile state</Label><select id="dm" value={d.domicile ?? ""} onChange={(e) => set({ domicile: e.target.value || null })} className={selectClass}><option value="">Select your state</option>{states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select></div>
          <div className="flex flex-col gap-2"><Label htmlFor="g">Gender</Label><select id="g" value={d.gender ?? ""} onChange={(e) => set({ gender: (e.target.value || null) as Profile["gender"] })} className={selectClass}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></div>
        </div>
      )}
      {step === 2 && (
        <div className="flex flex-col gap-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Counsellings to follow</legend>
            <div className="flex flex-wrap gap-2">
              {counsellings.map((c) => {
                const on = d.preferredCounsellings.includes(c.code);
                return (
                  <label key={c.code} className={`flex cursor-pointer items-center rounded-full border px-3 py-1.5 text-sm ${on ? "border-brand bg-brand-soft text-brand" : "border-border"}`}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => set({ preferredCounsellings: on ? d.preferredCounsellings.filter((x) => x !== c.code) : [...d.preferredCounsellings, c.code] })} />
                    {c.name}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="flex max-w-xs flex-col gap-2"><Label htmlFor="al">Email alerts</Label><select id="al" value={d.alerts} onChange={(e) => set({ alerts: e.target.value as Profile["alerts"] })} className={selectClass}><option value="instant">Instant</option><option value="digest">Daily digest</option><option value="off">Off</option></select></div>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="flex items-center gap-2">
        {step > 0 && <Button variant="outline" onClick={() => setStep(step - 1)}>Back</Button>}
        {canSkip && <button type="button" onClick={() => start(() => completeOnboarding({}, true, after))} className="text-sm text-muted-foreground hover:text-fg">Skip for now</button>}
        <Button className="ml-auto" disabled={pending} onClick={next}>{step < 2 ? "Next" : pending ? "Saving…" : "Finish"}</Button>
      </div>
    </Card>
  );
}
