"use client";

import { Check, Plus, Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toggleCompareAction, toggleShortlistAction } from "@/lib/actions/student";
import { cn } from "@/lib/utils";

/** ☆ Shortlist + "+ Compare" for any college row/card. Free plan → locked popover (04 §2). */
export function CollegeActions({
  collegeId,
  shortlisted,
  comparing,
  locked,
  size = "sm",
}: {
  collegeId: string;
  shortlisted: boolean;
  comparing: boolean;
  locked: boolean;
  size?: "sm" | "icon";
}) {
  const router = useRouter();
  const [, start] = useTransition();
  const [star, setStar] = useOptimistic(shortlisted);
  const [cmp, setCmp] = useOptimistic(comparing);

  if (locked)
    return (
      <Popover>
        <PopoverTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-muted-foreground")} aria-label="Shortlist (locked)">
          <Star /> {size === "sm" && "Shortlist"}
        </PopoverTrigger>
        <PopoverContent className="w-auto max-w-xs text-sm">
          Shortlisting is part of the Predictor plan.{" "}
          <Link href="/app/plan?highlight=predictor" className="font-semibold text-brand">See plans</Link>
        </PopoverContent>
      </Popover>
    );

  return (
    <span className="flex items-center gap-1.5">
      <button
        type="button"
        aria-pressed={star}
        aria-label={star ? "Remove from shortlist" : "Add to shortlist"}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), star && "border-warn/50 bg-warn-soft text-warn-fg")}
        onClick={() =>
          start(async () => {
            setStar(!star);
            const r = await toggleShortlistAction(collegeId);
            if (!r.ok) toast.error(r.error);
            else
              toast.success(r.message, {
                action: r.on ? { label: "View", onClick: () => router.push("/app/shortlist") } : { label: "Undo", onClick: () => void toggleShortlistAction(collegeId) },
              });
          })
        }
      >
        <Star className={cn(star && "fill-current")} />
        {size === "sm" && (star ? "Shortlisted" : "Shortlist")}
      </button>
      <button
        type="button"
        aria-pressed={cmp}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), cmp && "border-brand/40 bg-brand-soft text-brand")}
        onClick={() =>
          start(async () => {
            setCmp(!cmp);
            const r = await toggleCompareAction(collegeId);
            if (!r.ok) toast.error(r.error);
          })
        }
      >
        {cmp ? <Check /> : <Plus />}
        {size === "sm" && "Compare"}
      </button>
    </span>
  );
}
