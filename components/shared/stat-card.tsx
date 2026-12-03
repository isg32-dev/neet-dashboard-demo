import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Number tile (`.card.stat` on the canvas: 16px padding, 13px muted label, 24px bold value).
 * Numbers get Indian digit grouping. Strings pass through, so `[TOTAL]`-style placeholders work
 * until real data exists.
 */
export function StatCard({
  label,
  value,
  hint,
  tone,
  className,
}: {
  label: string;
  value: number | string | null;
  hint?: React.ReactNode;
  tone?: "danger" | "warn" | "success";
  className?: string;
}) {
  return (
    <Card className={cn("gap-1 p-4", className)}>
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <b
        className={cn(
          "text-2xl font-bold tracking-tight tabular-nums",
          tone === "danger" && "text-danger",
          tone === "warn" && "text-warn-fg",
          tone === "success" && "text-success",
        )}
      >
        {value == null ? "–" : typeof value === "number" ? formatNumber(value) : value}
      </b>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </Card>
  );
}

/** The responsive strip of stat cards used on S4, A1 and the locked teasers. */
export function StatGrid({ children }: { children: React.ReactNode }) {
  return <section className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">{children}</section>;
}
