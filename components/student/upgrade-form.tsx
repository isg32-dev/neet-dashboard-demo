"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PlanSlug } from "@/lib/access/features";
import { cancelUpgradeAction, requestUpgradeAction } from "@/lib/actions/student";
import { selectClass } from "@/components/predictor/rank-form";

export function UpgradeForm({ plans, initial }: { plans: { slug: PlanSlug; name: string }[]; initial?: PlanSlug }) {
  const [plan, setPlan] = useState<PlanSlug>(initial ?? plans[0]!.slug);
  const [contact, setContact] = useState<"email" | "phone">("email");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await requestUpgradeAction(plan, contact, message);
          if (r.ok) toast.success(r.message);
          else toast.error(r.error);
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="plan">Plan</Label>
          <select id="plan" value={plan} onChange={(e) => setPlan(e.target.value as PlanSlug)} className={selectClass}>
            {plans.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Contact me by</legend>
          <div className="flex gap-4 text-sm">
            {(["email", "phone"] as const).map((c) => (
              <label key={c} className="flex items-center gap-2 capitalize"><input type="radio" name="contact" checked={contact === c} onChange={() => setContact(c)} className="accent-[var(--color-brand)]" /> {c}</label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="msg">Message (optional)</Label>
        <Textarea id="msg" value={message} maxLength={500} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. Please call after 6 PM" />
      </div>
      <Button type="submit" disabled={pending} className="self-start">{pending ? "Sending…" : "Request upgrade"}</Button>
    </form>
  );
}

export function CancelRequest() {
  const [pending, start] = useTransition();
  return <Button size="sm" variant="outline" disabled={pending} onClick={() => start(async () => { await cancelUpgradeAction(); toast.success("Request cancelled"); })}>Cancel request</Button>;
}
