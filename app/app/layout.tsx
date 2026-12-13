import { Suspense } from "react";

import { AppShell } from "@/components/shell/app-shell";
import { DemoBar } from "@/components/shell/demo-bar";
import { MaintenanceBanner } from "@/components/shell/maintenance-banner";
import { STUDENT_NAV } from "@/components/shell/nav";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { TopbarSearch } from "@/components/shell/topbar-search";
import { UserChip } from "@/components/shell/user-chip";
import { CompareTray } from "@/components/student/compare-tray";
import { getAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/user";

async function StudentNav() {
  const user = await getCurrentUser();
  const access = await getAccess(user?.id ?? null);
  const locked = STUDENT_NAV.flatMap((g) => g.items)
    .filter((n) => n.feature && (!access.can(n.feature) || access.limit(n.feature) === "samples" || access.limit(n.feature) === "free_only"))
    .map((n) => n.href);
  return <SidebarNav groups={STUDENT_NAV} locked={locked} root="/app" />;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const plainNav = <SidebarNav groups={STUDENT_NAV} root="/app" />;
  return (
    <AppShell
      brandHref="/app"
      brandSub="NEET UG 2027"
      banner={
        <Suspense>
          <DemoBar />
          <MaintenanceBanner />
        </Suspense>
      }
      nav={
        <Suspense fallback={plainNav}>
          <StudentNav />
        </Suspense>
      }
      topbarLeft={<TopbarSearch />}
      topbarRight={
        <Suspense fallback={<span className="size-9" />}>
          <UserChip />
        </Suspense>
      }
    >
      {children}
      <Suspense>
        <CompareTray />
      </Suspense>
    </AppShell>
  );
}
