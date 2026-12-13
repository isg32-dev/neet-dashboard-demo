import { Bell } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { MarkAllNotificationsRead, NotificationList } from "@/components/student/notification-list";
import { studentContext } from "@/lib/auth/context";
import { getNotifications } from "@/lib/data/student";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

export default function Page(props: PageProps<"/app/notifications">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Notifications searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Notifications({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { user } = await studentContext("/app/notifications");
  const unreadOnly = (await searchParams).f === "unread";
  const all = await getNotifications(user.id);
  const list = all.filter((n) => !unreadOnly || !n.readAt);
  return (
    <>
      <PageHeader title="Notifications" actions={<MarkAllNotificationsRead disabled={!all.some((n) => !n.readAt)} />} />
      <div className="flex gap-1 self-start rounded-xl bg-surface-2 p-1">
        {[["", "All"], ["unread", "Unread"]].map(([k, l]) => (
          <Link key={k} href={k ? `/app/notifications?f=${k}` : "/app/notifications"} className={cn("rounded-lg px-3 py-1.5 text-sm font-medium", (k === "unread") === unreadOnly ? "bg-surface shadow-card" : "text-muted-foreground")}>{l}</Link>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<Bell />} title={unreadOnly ? "No unread notifications" : "No notifications yet"} />
      ) : (
        <NotificationList items={list.map((n) => ({ id: n.id, kind: n.kind, text: n.text, href: n.href, when: formatDateTime(n.createdAt), unread: !n.readAt }))} />
      )}
    </>
  );
}
