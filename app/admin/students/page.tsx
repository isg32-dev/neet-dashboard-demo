import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { getEmailTemplates, getSettings, listStudents } from "@/lib/data/admin";
import { getStates } from "@/lib/data/catalog";
import { now } from "@/lib/data/runtime";
import { isoDateIst } from "@/lib/format";
import { StudentsTable } from "./students-table";

export const metadata: Metadata = { title: "Students" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton rows={10} />}>
      <Students />
    </Suspense>
  );
}

async function Students() {
  await staffContext();
  const [rows, settings, states, templates] = await Promise.all([listStudents(), getSettings(), getStates(), getEmailTemplates()]);
  const t = now();
  return (
    <>
      <PageHeader title="Students" description="Search, filter and manage student accounts and plans." />
      <StudentsTable
        now={t.toISOString()}
        today={isoDateIst(t)}
        defaultEnd={isoDateIst(new Date(t.getTime() + settings.defaultValidityDays * 86400000))}
        states={states}
        templates={templates.map((x) => ({ key: x.key, name: x.name }))}
        rows={rows.map((r) => ({ ...r, expiresAt: r.expiresAt?.toISOString() ?? null, lastActiveAt: r.lastActiveAt.toISOString(), joinedAt: r.joinedAt.toISOString() }))}
      />
    </>
  );
}
