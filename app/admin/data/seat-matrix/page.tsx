import type { Metadata } from "next";
import { Suspense } from "react";

import { ImportPanel } from "@/components/admin/import-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { browseSeats } from "@/lib/data/admin";
import { getCounsellings, getCutoffYears, listColleges } from "@/lib/data/catalog";
import type { Course } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Seat matrix" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/admin/data/seat-matrix">) {
  return (
    <Suspense fallback={<PageSkeleton rows={10} />}>
      <Seats searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Seats({ searchParams }: { searchParams: Promise<SP> }) {
  await staffContext();
  const sp = await searchParams;
  const [counsellings, years, colleges] = await Promise.all([getCounsellings(true), getCutoffYears(), listColleges({ includeUnpublished: true })]);
  const c = counsellings.find((x) => x.code === one(sp.counselling)) ?? counsellings[0]!;
  const f = { counselling: c.code, course: (one(sp.course) || "MBBS") as Course, seatType: one(sp.seatType) || undefined, collegeId: one(sp.college) || undefined };
  const { rows, total } = await browseSeats(f, 300);
  const sum = rows.reduce((a, r) => a + r.seats, 0);
  const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";
  return (
    <>
      <PageHeader title="Seat matrix" description="Seats per college, quota and category. They feed seat status totals and the college Seats tab." />
      <ImportPanel kind="seat_matrix" years={years} counsellings={counsellings.map((x) => ({ code: x.code, name: x.name, rounds: x.rounds }))} />
      <form className="flex flex-wrap gap-2" action="/admin/data/seat-matrix">
        <select name="counselling" defaultValue={c.code} className={sel} aria-label="Counselling">{counsellings.map((x) => <option key={x.code} value={x.code}>{x.short}</option>)}</select>
        <select name="course" defaultValue={f.course} className={sel} aria-label="Course"><option>MBBS</option><option>BDS</option></select>
        <select name="seatType" defaultValue={f.seatType ?? ""} className={sel} aria-label="Seat type"><option value="">All quotas</option>{c.seatTypes.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select>
        <select name="college" defaultValue={f.collegeId ?? ""} className={`${sel} max-w-60`} aria-label="College"><option value="">All colleges</option>{colleges.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>
      <p className="text-sm text-muted-foreground">{formatNumber(total)} rows · {formatNumber(sum)} seats shown</p>
      {rows.length === 0 ? <EmptyState title="No seat rows for these filters" /> : (
        <Card className="gap-0 overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground"><tr>{["College", "Course", "Quota", "Category", "PwD", "Seats", "Year", "Batch"].map((h) => <th key={h} className="px-3 py-2.5 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="max-w-64 truncate px-3 py-2">{r.college}</td><td className="px-3 py-2">{r.course}</td><td className="px-3 py-2">{r.seatType}</td><td className="px-3 py-2">{r.category}</td>
                  <td className="px-3 py-2">{r.pwd ? "Y" : "N"}</td><td className="px-3 py-2 font-semibold tabular-nums">{r.seats}</td><td className="px-3 py-2">{r.year}</td><td className="px-3 py-2 text-xs text-muted-foreground">{r.batchId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
