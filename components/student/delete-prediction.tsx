"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { deletePredictionAction } from "@/lib/actions/student";

export function DeletePrediction({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} aria-label="Delete prediction" className="grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-danger-soft hover:text-danger" onClick={() => start(async () => { await deletePredictionAction(id); toast.success("Prediction deleted"); })}>
      <Trash2 className="size-4" />
    </button>
  );
}
