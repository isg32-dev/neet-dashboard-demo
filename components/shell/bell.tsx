"use client";

import { Bell as BellIcon } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { markNotificationsReadAction } from "@/lib/actions/student";
import { cn } from "@/lib/utils";

export type BellItem = { id: string; text: string; href: string; when: string; unread: boolean };

/** Latest 10 notifications, unread bold, "Mark all read", "See all" (02 top bar). */
export function Bell({ items, unread }: { items: BellItem[]; unread: number }) {
  const [pending, start] = useTransition();
  return (
    <Popover>
      <PopoverTrigger className="relative grid size-9 place-items-center rounded-xl border border-border hover:bg-surface-2" aria-label={`Notifications, ${unread} unread`}>
        <BellIcon className="size-4" />
        {unread > 0 && <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">{unread}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-sm font-semibold">Notifications</span>
          <button type="button" disabled={pending || unread === 0} onClick={() => start(() => markNotificationsReadAction())} className="text-xs text-brand disabled:text-muted-foreground">
            Mark all read
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted-foreground">You’re all caught up.</p>}
          {items.map((n) => (
            <Link key={n.id} href={n.href} onClick={() => n.unread && start(() => markNotificationsReadAction(n.id))} className="flex gap-2 px-3 py-2.5 hover:bg-surface-2">
              <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", n.unread ? "bg-brand" : "bg-transparent")} />
              <span className="flex flex-col">
                <span className={cn("text-sm", n.unread && "font-semibold")}>{n.text}</span>
                <span className="text-xs text-muted-foreground">{n.when}</span>
              </span>
            </Link>
          ))}
        </div>
        <Link href="/app/notifications" className="block border-t border-border px-3 py-2 text-center text-sm font-medium text-brand">See all</Link>
      </PopoverContent>
    </Popover>
  );
}
