import { Inbox } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * design/04 §1 "Empty state": icon + one line + one action. Text comes in as props because admins
 * will edit it later (SiteContent). `variant="soon"` is the "No data yet" state from 04 §3.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  variant = "empty",
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: { label: string; href: string } | React.ReactNode;
  variant?: "empty" | "soon";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-strong px-6 py-10 text-center",
        variant === "soon" && "bg-surface-2/50",
        className,
      )}
    >
      <span className="grid size-10 place-items-center rounded-[14px] bg-surface-2 text-muted-foreground [&_svg]:size-[18px]" aria-hidden>
        {icon ?? <Inbox />}
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-semibold">{title}</p>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action &&
        (isLinkAction(action) ? (
          <Link href={action.href} className={buttonVariants({ variant: "outline", size: "sm" })}>
            {action.label}
          </Link>
        ) : (
          action
        ))}
    </div>
  );
}

function isLinkAction(a: unknown): a is { label: string; href: string } {
  return typeof a === "object" && a != null && "href" in a && "label" in a && !("$$typeof" in a);
}
