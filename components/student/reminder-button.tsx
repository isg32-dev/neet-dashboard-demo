"use client";

import { Bell, BellRing } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { buttonVariants } from "@/components/ui/button";
import { applicationClickAction, toggleReminderAction, webinarReminderAction } from "@/lib/actions/student";
import { cn } from "@/lib/utils";

export function ReminderButton({ id, on, kind = "application" }: { id: string; on: boolean; kind?: "application" | "webinar" }) {
  const [state, set] = useOptimistic(on);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      aria-pressed={state}
      className={cn(buttonVariants({ size: "sm", variant: "outline" }), state && "border-brand/40 bg-brand-soft text-brand")}
      onClick={() =>
        start(async () => {
          set(!state);
          if (kind === "webinar") {
            await webinarReminderAction(id);
            toast.success(state ? "Reminder removed" : "We’ll remind you before it starts");
          } else toast.success((await toggleReminderAction(id)).message);
        })
      }
    >
      {state ? <BellRing /> : <Bell />} {state ? "Reminder on" : "Remind me"}
    </button>
  );
}

/** Official link that counts the click (admin stats) and opens in a new tab. */
export function OfficialLink({ id, href, children = "Official link ↗" }: { id: string; href: string; children?: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" onClick={() => void applicationClickAction(id)} className="text-sm font-medium text-brand hover:underline">
      {children}
    </a>
  );
}
