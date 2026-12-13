import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CollegeForm } from "@/components/admin/college-form";
import { History } from "@/components/admin/history";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getCollegeById, getCollegeCutoffs, getCollegeSeats, getCounsellings, getStates } from "@/lib/data/catalog";
import { now } from "@/lib/data/runtime";
import type { College } from "@/lib/data/types";

export const metadata: Metadata = { title: "Edit college" };

export default function Page(props: PageProps<"/admin/colleges/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Edit params={props.params} />
    </Suspense>
  );
}

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await staffContext();
  const { id } = await params;
  const [counsellings, states] = await Promise.all([getCounsellings(true), getStates()]);
  const isNew = id === "new";
  const existing = isNew ? null : await getCollegeById(id);
  if (!isNew && !existing) notFound();
  const college: College = existing ?? {
    id: "", slug: "", name: "", shortName: null, codes: {}, type: "govt", stateCode: states[0]!.code, city: "", address: "", established: 0, university: "", nirf: null, beds: null, hostel: true,
    website: "", phone: "", email: "", courses: ["MBBS"], seats: { MBBS: 0, BDS: 0 }, fees: [{ quota: "Govt", tuition: 0, hostel: 0, other: 0 }], feesYear: now().getFullYear() - 1, bond: null, stipend: null, about: "", published: false, updatedAt: now(),
  };
  const [cuts, seats] = existing ? await Promise.all([getCollegeCutoffs(existing.id), getCollegeSeats(existing.id)]) : [[], []];
  return (
    <>
      <PageHeader crumb={{ label: "Colleges", href: "/admin/colleges" }} title={isNew ? "New college" : college.name} />
      <CollegeForm college={college} counsellings={counsellings.map((c) => ({ code: c.code, short: c.short }))} states={states} />
      {existing && (
        <Card className="flex-row flex-wrap gap-6 p-5 text-sm">
          <span><strong>{cuts.length}</strong> cutoff rows · <Link href={`/admin/data/cutoffs?college=${existing.id}`} className="text-brand">edit in Data → Cutoffs</Link></span>
          <span><strong>{seats.length}</strong> seat matrix rows · <Link href={`/admin/data/seat-matrix?college=${existing.id}`} className="text-brand">edit in Data → Seat matrix</Link></span>
        </Card>
      )}
      {existing && <History entity="College" entityId={existing.id} />}
    </>
  );
}
