import { Suspense } from "react";

import { AppShell } from "@/components/shell/app-shell";
import { DemoBar } from "@/components/shell/demo-bar";
import { MaintenanceBanner } from "@/components/shell/maintenance-banner";
import { ADMIN_NAV } from "@/components/shell/nav";
import { SidebarNav } from "@/components/shell/sidebar-nav";
import { UserChip } from "@/components/shell/user-chip";
import { requireStaff } from "@/lib/auth/user";

/** Second check after proxy.ts; each admin page and action calls requireStaff() too. */
async function StaffGate() {
  await requireStaff();
  return null;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      brandHref="/admin"
      brandSub="Admin"
      banner={
        <Suspense>
          <DemoBar />
          <MaintenanceBanner />
        </Suspense>
      }
      nav={<SidebarNav groups={ADMIN_NAV} root="/admin" />}
      topbarRight={
        <Suspense fallback={<span className="size-9" />}>
          <StaffGate />
          <UserChip showPlan={false} />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
