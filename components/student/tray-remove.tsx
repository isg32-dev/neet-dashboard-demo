"use client";

import { X } from "lucide-react";
import { useTransition } from "react";

import { toggleCompareAction } from "@/lib/actions/student";

export function TrayRemove({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(async () => void (await toggleCompareAction(id)))} className="grid size-5 place-items-center rounded-full hover:bg-border" aria-label="Remove from compare">
      <X className="size-3" />
    </button>
  );
}
