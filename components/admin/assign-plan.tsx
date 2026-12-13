"use client";

import { useState } from "react";

import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { PlanSlug } from "@/lib/access/features";
import { assignPlanAction } from "@/lib/actions/admin";
import { useRun } from "./use-run";

/** A2 "Assign plan" drawer: plan · start (today) · expiry (date or plan default) · note · activation email. */
export function AssignPlanDrawer({ userIds, trigger, today, defaultEnd, initialPlan = "predictor" }: { userIds: string[]; trigger: React.ReactElement; today: string; defaultEnd: string; initialPlan?: PlanSlug }) {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState<PlanSlug>(initialPlan);
  const [start, setStart] = useState(today);
  const [useDefault, setUseDefault] = useState(true);
  const [end, setEnd] = useState(defaultEnd);
  const [note, setNote] = useState("");
  const [email, setEmail] = useState(true);
  const [pending, run] = useRun();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Assign plan</SheetTitle>
          <SheetDescription>{userIds.length === 1 ? "This replaces their current plan." : `${userIds.length} students. This replaces their current plans.`}</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 px-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ap-plan">Plan</Label>
            <select id="ap-plan" value={plan} onChange={(e) => setPlan(e.target.value as PlanSlug)} className={selectClass}>
              <option value="predictor">Predictor</option>
              <option value="companion">Companion</option>
              <option value="free">Free (removes paid plan)</option>
            </select>
          </div>
          <div className="flex flex-col gap-2"><Label htmlFor="ap-start">Start date</Label><Input id="ap-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="ap-end">Expiry</Label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={useDefault} onChange={(e) => setUseDefault(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> Plan default ({defaultEnd})</label>
            {!useDefault && <Input id="ap-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />}
          </div>
          <div className="flex flex-col gap-2"><Label htmlFor="ap-note">Note</Label><Input id="ap-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Paid ₹999 via UPI, ref 4821" /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={email} onChange={(e) => setEmail(e.target.checked)} className="size-4 accent-[var(--color-brand)]" /> Send activation email</label>
        </div>
        <SheetFooter>
          <Button
            disabled={pending}
            onClick={() =>
              run(() => assignPlanAction({ userIds, plan, startsAt: `${start}T00:00:00+05:30`, endsAt: plan === "free" ? null : `${useDefault ? defaultEnd : end}T23:59:00+05:30`, note, sendEmail: email }), () => setOpen(false))
            }
          >
            {pending ? "Saving…" : "Save"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
