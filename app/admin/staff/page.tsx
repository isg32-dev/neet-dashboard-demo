import type { Metadata } from "next";
import { Suspense } from "react";

import { History } from "@/components/admin/history";
import { StaffManager } from "@/components/admin/staff-manager";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { listStaff } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Staff" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Staff />
    </Suspense>
  );
}

async function Staff() {
  const { user } = await staffContext("super_admin");
  const rows = await listStaff();
  return (
    <>
      <PageHeader title="Staff" description="Admins and super admins. There must always be at least one active super admin." />
      <StaffManager canEdit rows={rows.map((r) => ({ id: r.id, name: r.name, email: r.email, role: r.role, blocked: r.blocked, lastActive: formatDateTime(r.lastActiveAt), me: r.id === user.id }))} />
      <History entity="User" />
    </>
  );
}
