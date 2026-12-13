import Link from "next/link";

import { cn } from "@/lib/utils";

export function PredictorTabs({ active }: { active: "rank" | "college" | "history" }) {
  const tabs = [["rank", "Rank predictor", "/app/predictors/rank"], ["college", "College predictor", "/app/predictors/college"], ["history", "History", "/app/predictors/history"]] as const;
  return (
    <nav className="flex gap-1 rounded-xl bg-surface-2 p-1 self-start" aria-label="Predictors">
      {tabs.map(([k, l, href]) => (
        <Link key={k} href={href} aria-current={active === k ? "page" : undefined} className={cn("rounded-lg px-3 py-1.5 text-sm font-medium", active === k ? "bg-surface text-fg shadow-card" : "text-muted-foreground hover:text-fg")}>{l}</Link>
      ))}
    </nav>
  );
}
