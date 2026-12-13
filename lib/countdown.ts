import type { ApplicationStatus } from "@/lib/data/types";

/** "Closes in 2 d 4 h" / "Opens in 3 d" / "Closed" + tone (04 §1 countdown chip: red when ≤3 days). */
export function countdown(start: Date, end: Date | null, status: ApplicationStatus, now: Date) {
  const span = (ms: number) => {
    const h = Math.max(0, Math.round(ms / 3600000));
    const d = Math.floor(h / 24);
    return d > 0 ? `${d} d ${h % 24} h` : `${h} h`;
  };
  if (status === "closed") return { label: "Closed", tone: "muted" as const };
  if (status === "upcoming") return { label: `Opens in ${span(start.getTime() - now.getTime())}`, tone: "info" as const };
  if (!end) return { label: "Out now", tone: "success" as const };
  const left = end.getTime() - now.getTime();
  return { label: `Closes in ${span(left)}`, tone: left <= 3 * 86400000 ? ("danger" as const) : ("warn" as const) };
}

export const TONE_CLASS = {
  muted: "bg-surface-2 text-muted-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warn: "bg-warn-soft text-warn-fg",
  danger: "bg-danger-soft text-danger",
} as const;

export const STATUS_LABEL: Record<ApplicationStatus, string> = { upcoming: "Upcoming", open: "Open", closing: "Closing soon", closed: "Closed" };
