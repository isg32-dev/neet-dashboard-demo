"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** P1 §2: score → /rank-predictor?score=X, which shows the result immediately. */
export function QuickRankBox() {
  const router = useRouter();
  const [score, setScore] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const n = Number(score);
        if (score.trim() === "" || !Number.isInteger(n) || n < 0 || n > 720) return setError("Enter a score between 0 and 720");
        router.push(`/rank-predictor?score=${n}`);
      }}
    >
      <label htmlFor="quick-score" className="text-sm font-medium">Enter your NEET score</label>
      <div className="flex gap-2">
        <Input id="quick-score" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="e.g. 612" aria-invalid={!!error} className="max-w-40" />
        <Button type="submit">Predict</Button>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
    </form>
  );
}
