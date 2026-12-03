"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Chance } from "@/lib/predictor/chance";
import { cn } from "@/lib/utils";

export const CHANCE_LABEL: Record<Chance, string> = { good: "Good", may: "May get", tough: "Tough" };

/** CLAUDE.md: good = success-soft/success, may = warn-soft/warn-fg, tough = surface-2/fg. */
export const CHANCE_CLASS: Record<Chance, string> = {
  good: "bg-success-soft text-success",
  may: "bg-warn-soft text-warn-fg",
  tough: "bg-surface-2 text-fg",
};

/**
 * design/04 §1: always colour AND a word. The reason ("Closed at 11,240 in R2", from chanceFor) opens on
 * hover or tap. Base UI tooltips are disabled on touch, so this is a Popover with openOnHover, and the
 * reason is also part of the accessible name for screen readers.
 */
export function ChanceBadge({ chance, reason, className }: { chance: Chance; reason?: string; className?: string }) {
  const badge = cn(
    "inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap",
    CHANCE_CLASS[chance],
    className,
  );
  const dot = <span aria-hidden className="size-1.5 rounded-full bg-current" />;
  if (!reason)
    return (
      <span className={badge}>
        {dot}
        {CHANCE_LABEL[chance]}
      </span>
    );
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={150}
        aria-label={`${CHANCE_LABEL[chance]} chance. ${reason}`}
        className={cn(badge, "cursor-help outline-none focus-visible:ring-3 focus-visible:ring-ring/50")}
      >
        {dot}
        {CHANCE_LABEL[chance]}
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto max-w-xs px-3 py-2 text-xs">
        {reason}
      </PopoverContent>
    </Popover>
  );
}
