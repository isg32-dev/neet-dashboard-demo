"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import type { Result } from "@/lib/actions/admin";

/** Runs a staff Server Action, toasts the result, refreshes. Returns [pending, run]. */
export function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<Result>, after?: (r: Extract<Result, { ok: true }>) => void) =>
    start(async () => {
      const r = await fn();
      if (r.ok) {
        if (r.message) toast.success(r.message);
        after?.(r);
        router.refresh();
      } else toast.error(r.error);
    });
  return [pending, run] as const;
}
