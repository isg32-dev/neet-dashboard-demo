import { Check, Lock } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PlanSlug } from "@/lib/access/features";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Locked-feature pattern, design/04 §2 (SeatStatusLocked board).
 *
 * These components never take the locked data itself: a teaser gets only what is safe to show on
 * the student's plan (e.g. the totals strip), and LockedMoreRow gets a count. The page decides
 * what is safe with getAccess() BEFORE querying, so locked rows never reach the browser. The
 * blurred rows behind the card are empty boxes, not blurred real data.
 */

const PLAN_NAMES: Record<PlanSlug, string> = { free: "Free", predictor: "Predictor", companion: "Companion" };

export const plansHref = (highlight?: PlanSlug) => (highlight ? `/app/plan?highlight=${highlight}` : "/app/plan");

export function LockCard({
  feature,
  benefits,
  includedIn,
  requestUpgrade,
  className,
}: {
  /** "Seat status": the heading reads "Seat status is part of the Predictor plan". */
  feature: string;
  benefits: [string, string, string];
  includedIn: Exclude<PlanSlug, "free">[];
  /** The Request upgrade control (M7 wires the action). Falls back to a link to My plan. */
  requestUpgrade?: React.ReactNode;
  className?: string;
}) {
  const lowest = includedIn[0];
  return (
    <Card className={cn("w-[min(460px,100%)] gap-3.5 p-6 shadow-pop", className)}>
      <span className="grid size-10 place-items-center rounded-[14px] bg-surface-2" aria-hidden>
        <Lock className="size-[18px]" />
      </span>
      <h2 className="text-lg font-semibold">
        {feature} is part of the {PLAN_NAMES[lowest]} plan
      </h2>
      <ul className="flex flex-col gap-2.5">
        {benefits.map((b) => (
          <li key={b} className="flex items-start gap-2.5 text-sm">
            <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            {b}
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-muted-foreground">
        Included in{" "}
        {includedIn.map((p, i) => (
          <span key={p}>
            {i > 0 && (i === includedIn.length - 1 ? " and " : ", ")}
            <strong className="font-semibold text-fg">{PLAN_NAMES[p]}</strong>
          </span>
        ))}
        .
      </p>
      <div className="flex flex-wrap gap-2">
        {requestUpgrade ?? (
          <Link href={plansHref(lowest)} className={buttonVariants()}>
            Request upgrade
          </Link>
        )}
        <Link href={plansHref(lowest)} className={buttonVariants({ variant: "outline" })}>
          See plans
        </Link>
      </div>
    </Card>
  );
}

/**
 * Whole page locked: the safe teaser (children), then empty blurred rows with the lock card on top.
 */
export function LockedTeaser({
  children,
  rows = 6,
  ...card
}: React.ComponentProps<typeof LockCard> & { children?: React.ReactNode; rows?: number }) {
  return (
    <>
      {children}
      {/* Rows and card share one grid cell, so the section grows to whichever is taller (no overlap on phones).
          The card needs z-10: the rows have opacity, which paints them above unpositioned siblings. */}
      <section className="grid">
        <div aria-hidden className="pointer-events-none col-start-1 row-start-1 flex flex-col gap-2 opacity-55 blur-[3px]">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="h-11 rounded-2xl border border-border bg-surface" />
          ))}
        </div>
        <div className="relative z-10 col-start-1 row-start-1 flex justify-center self-start px-3 pt-6">
          <LockCard {...card} />
        </div>
      </section>
    </>
  );
}

/** Partly locked list (S2 results on Free): "89 more colleges → Upgrade". Takes a count, never rows. */
export function LockedMoreRow({
  count,
  noun,
  plan = "predictor",
}: {
  count: number;
  /** Plural noun: "colleges". */
  noun: string;
  plan?: Exclude<PlanSlug, "free">;
}) {
  if (count <= 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border-strong bg-brand-soft/40 px-4 py-3">
      <span className="flex items-center gap-2 text-sm">
        <Lock className="size-4 text-brand" aria-hidden />
        <strong className="font-semibold">
          {formatNumber(count)} more {noun}
        </strong>
        <span className="text-muted-foreground">on the {PLAN_NAMES[plan]} plan</span>
      </span>
      <Link href={plansHref(plan)} className={buttonVariants({ size: "sm" })}>
        Upgrade
      </Link>
    </div>
  );
}
