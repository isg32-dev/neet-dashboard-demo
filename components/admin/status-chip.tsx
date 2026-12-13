import { cn } from "@/lib/utils";

const TONE: Record<string, string> = {
  draft: "bg-surface-2 text-muted-foreground",
  scheduled: "bg-info-soft text-info",
  published: "bg-success-soft text-success",
  archived: "bg-surface-2 text-subtle line-through",
  preview: "bg-warn-soft text-warn-fg",
  rolled_back: "bg-surface-2 text-muted-foreground",
  discarded: "bg-surface-2 text-subtle",
  free: "bg-surface-2 text-fg",
  predictor: "bg-info-soft text-info",
  companion: "bg-brand-soft text-brand",
  blocked: "bg-danger-soft text-danger",
  active: "bg-success-soft text-success",
  pending: "bg-warn-soft text-warn-fg",
  unavailable: "bg-danger-soft text-danger",
  ok: "bg-success-soft text-success",
  upcoming: "bg-info-soft text-info",
  open: "bg-success-soft text-success",
  closing: "bg-warn-soft text-warn-fg",
  closed: "bg-surface-2 text-muted-foreground",
  extended: "bg-brand-soft text-brand",
  live: "bg-danger-soft text-danger",
  ended: "bg-surface-2 text-muted-foreground",
};

export function StatusChip({ status, label, className }: { status: string; label?: string; className?: string }) {
  return <span className={cn("inline-flex h-[22px] items-center rounded-full px-2 text-xs font-medium whitespace-nowrap capitalize", TONE[status] ?? "bg-surface-2", className)}>{label ?? status.replace("_", " ")}</span>;
}
