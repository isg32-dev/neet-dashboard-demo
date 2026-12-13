"use client";

import { Bell, BookOpen, CalendarClock, CreditCard, Megaphone, Video } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";

import { markNotificationsReadAction } from "@/lib/actions/student";
import type { NotificationKind } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const ICON: Record<NotificationKind, React.ComponentType<{ className?: string }>> = { announcement: Megaphone, deadline: CalendarClock, plan: CreditCard, content: BookOpen, webinar: Video };

export function NotificationList({ items }: { items: { id: string; kind: NotificationKind; text: string; href: string; when: string; unread: boolean }[] }) {
  const [, start] = useTransition();
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      {items.map((n) => {
        const I = ICON[n.kind] ?? Bell;
        return (
          <li key={n.id}>
            <Link href={n.href} onClick={() => n.unread && start(() => markNotificationsReadAction(n.id))} className={cn("flex items-center gap-3 px-4 py-3 hover:bg-surface-2", n.unread && "bg-brand-soft/30")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2"><I className="size-4 text-muted-foreground" /></span>
              <span className="flex flex-1 flex-col">
                <span className={cn("text-sm", n.unread && "font-semibold")}>{n.text}</span>
                <span className="text-xs text-muted-foreground">{n.when}</span>
              </span>
              {n.unread && <span className="size-2 rounded-full bg-brand" aria-label="Unread" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MarkAllNotificationsRead({ disabled }: { disabled: boolean }) {
  const [pending, start] = useTransition();
  return <button type="button" disabled={disabled || pending} onClick={() => start(() => markNotificationsReadAction())} className="text-sm font-medium text-brand disabled:text-muted-foreground">Mark all read</button>;
}
