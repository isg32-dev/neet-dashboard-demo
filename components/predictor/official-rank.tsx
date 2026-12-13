"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { setOfficialRank } from "@/lib/actions/student";

/** S2: "Enter my actual rank" once NEET results are out → profile rank becomes "official". */
export function OfficialRank({ current }: { current: number | null }) {
  const [v, setV] = useState(current ? String(current) : "");
  const [pending, start] = useTransition();
  return (
    <Card id="actual" className="scroll-mt-24 gap-3 p-5">
      <h2 className="text-sm font-semibold">Enter my actual rank</h2>
      <p className="text-sm text-muted-foreground">Once NEET results are out, save your official All India Rank. Every college prediction then uses it.</p>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await setOfficialRank(Number(v));
            if (r.ok) toast.success(r.message);
            else toast.error(r.error);
          });
        }}
      >
        <Input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ""))} placeholder="e.g. 14250" className="max-w-48" aria-label="All India Rank" />
        <Button type="submit" variant="outline" disabled={pending || !v}>Save official rank</Button>
      </form>
    </Card>
  );
}
