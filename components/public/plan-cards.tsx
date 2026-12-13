import { Check } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { PlanInfo } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/** P1 §7 / P4: the three plan cards. Visitors go to sign-up with the plan remembered. */
export function PlanCards({ plans }: { plans: PlanInfo[] }) {
  const shown = plans.filter((p) => p.visible);
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {shown.map((p) => {
        const featured = p.slug === "companion";
        return (
          <div key={p.slug} className={cn("flex flex-col gap-4 rounded-2xl border bg-surface p-6 shadow-card", featured ? "border-brand ring-1 ring-brand" : "border-border")}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{p.name}</h3>
              {featured && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">Most complete</span>}
            </div>
            <div>
              <span className="text-3xl font-bold">{p.slug === "free" ? "₹0" : (p.displayPrice ?? "[PRICE]")}</span>
              <span className="block text-xs text-muted-foreground">{p.validity}</span>
            </div>
            <p className="text-sm text-muted-foreground">{p.description}</p>
            <ul className="flex flex-1 flex-col gap-2 text-sm">
              {p.bullets.map((b) => <li key={b} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" /> {b}</li>)}
            </ul>
            <Link href={p.slug === "free" ? "/signup" : `/signup?plan=${p.slug}`} className={buttonVariants({ variant: featured ? "default" : "outline" })}>
              {p.slug === "free" ? "Get started" : "Request"}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
