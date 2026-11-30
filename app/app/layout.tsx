import { Suspense } from "react";

import { AppShell } from "@/components/shell/app-shell";
import { STUDENT_NAV } from "@/components/shell/nav";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { UserChip } from "@/components/shell/user-chip";
import { getAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/user";

async function StudentNav() {
  const user = await getCurrentUser();
  const access = await getAccess(user?.id ?? null);
  const locked = STUDENT_NAV.flatMap((g) => g.items)
    .filter((n) => n.feature && (!access.can(n.feature) || access.limit(n.feature) === "samples"))
    .map((n) => n.href);
  return <SidebarNav groups={STUDENT_NAV} locked={locked} root="/app" />;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const plainNav = <SidebarNav groups={STUDENT_NAV} root="/app" />;
  return (
    <AppShell
      brandHref="/app"
      brandSub="NEET UG 2027"
      nav={
        <Suspense fallback={plainNav}>
          <StudentNav />
        </Suspense>
      }
      topbarRight={
        <Suspense fallback={<span className="size-9" />}>
          <UserChip />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
