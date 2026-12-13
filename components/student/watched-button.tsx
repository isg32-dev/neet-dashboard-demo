"use client";

import { CheckCircle2 } from "lucide-react";
import { useOptimistic, useTransition } from "react";

import { buttonVariants } from "@/components/ui/button";
import { toggleWatchedAction } from "@/lib/actions/student";
import { cn } from "@/lib/utils";

export function WatchedButton({ id, on }: { id: string; on: boolean }) {
  const [state, set] = useOptimistic(on);
  const [, start] = useTransition();
  return (
    <button type="button" aria-pressed={state} onClick={() => start(async () => { set(!state); await toggleWatchedAction(id); })} className={cn(buttonVariants({ size: "sm", variant: "outline" }), state && "border-success/40 bg-success-soft text-success")}>
      <CheckCircle2 /> {state ? "Watched" : "Mark as watched"}
    </button>
  );
}
