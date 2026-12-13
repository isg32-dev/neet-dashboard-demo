import Link from "next/link";

import { getAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/user";
import { getNotifications } from "@/lib/data/student";
import { formatDate, formatDateTime } from "@/lib/format";
import { isMock } from "@/lib/mode";
import { Bell } from "./bell";
import { UserMenu } from "./user-menu";

/** Top-bar right side. Students: plan chip, bell, avatar menu. Staff: avatar menu. Reads the session → <Suspense>. */
export async function UserChip({ showPlan = true }: { showPlan?: boolean }) {
  const user = await getCurrentUser();
  if (!user) return <Link href="/login" className="text-sm font-medium text-brand">Sign in</Link>;
  const name = user.name ?? user.email;
  if (!showPlan) return <UserMenu name={name} email={user.email} staff />;
  const access = await getAccess(user.id);
  const notes = isMock ? await getNotifications(user.id) : [];
  const ends = access.plan.endsAt;
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link href="/app/plan" className="rounded-full border border-border px-3 py-1 text-xs font-medium text-fg hover:bg-surface-2">
        {access.plan.name}
        {ends && <span className="text-muted-foreground max-sm:hidden"> · till {formatDate(ends)}</span>}
      </Link>
      <Bell
        unread={notes.filter((n) => !n.readAt).length}
        items={notes.slice(0, 10).map((n) => ({ id: n.id, text: n.text, href: n.href, when: formatDateTime(n.createdAt), unread: !n.readAt }))}
      />
      <UserMenu name={name} email={user.email} />
    </div>
  );
}
