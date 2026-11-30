import Link from "next/link";

import { SITE_NAME } from "@/lib/site";

import { cn } from "@/lib/utils";

/** `inverted` = for use on a solid brand-colour panel. */
export function Brand({ href = "/", sub, inverted = false }: { href?: string; sub?: string; inverted?: boolean }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 px-1", inverted ? "text-brand-fg" : "text-fg")}>
      <span
        className={cn(
          "grid size-8 place-items-center rounded-xl text-sm font-bold",
          inverted ? "bg-brand-fg text-brand" : "bg-brand text-brand-fg",
        )}
      >
        NC
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold">{SITE_NAME}</span>
        {sub && <span className={cn("text-xs", inverted ? "opacity-80" : "text-muted-foreground")}>{sub}</span>}
      </span>
    </Link>
  );
}
