import type { Metadata } from "next";
import { Suspense } from "react";

import { CutoffRows } from "@/components/admin/cutoff-rows";
import { History } from "@/components/admin/history";
import { ImportPanel } from "@/components/admin/import-panel";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { staffContext } from "@/lib/auth/context";
import { browseCutoffs } from "@/lib/data/admin";
import { getCounsellings, getCutoffYears, listColleges } from "@/lib/data/catalog";
import type { Course } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Cutoffs" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/admin/data/cutoffs">) {
  return (
    <Suspense fallback={<PageSkeleton rows={10} />}>
      <Cutoffs searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Cutoffs({ searchParams }: { searchParams: Promise<SP> }) {
  await staffContext();
  const sp = await searchParams;
  const [counsellings, years, colleges] = await Promise.all([getCounsellings(true), getCutoffYears(), listColleges({ includeUnpublished: true })]);
  const counselling = one(sp.counselling) ?? counsellings[0]!.code;
  const c = counsellings.find((x) => x.code === counselling) ?? counsellings[0]!;
  const f = {
    counselling: c.code,
    year: Number(one(sp.year)) || years[years.length - 1],
    round: one(sp.round) || undefined,
    course: (one(sp.course) || "MBBS") as Course,
    seatType: one(sp.seatType) || undefined,
    category: one(sp.category) || undefined,
    pwd: one(sp.pwd) === "Y" ? true : one(sp.pwd) === "N" ? false : undefined,
    collegeId: one(sp.college) || undefined,
  };
  const { rows, total } = await browseCutoffs(f, 200);
  const sel = "h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm";
  return (
    <>
      <PageHeader title="Cutoffs" description="Closing ranks. They feed the college predictor, seat status and college pages." />
      <ImportPanel kind="cutoff" years={years} counsellings={counsellings.map((x) => ({ code: x.code, name: x.name, rounds: x.rounds }))} />
      <form className="flex flex-wrap gap-2" action="/admin/data/cutoffs">
        <select name="counselling" defaultValue={c.code} className={sel} aria-label="Counselling">{counsellings.map((x) => <option key={x.code} value={x.code}>{x.short}</option>)}</select>
        <select name="year" defaultValue={f.year} className={sel} aria-label="Year">{years.map((y) => <option key={y}>{y}</option>)}</select>
        <select name="round" defaultValue={f.round ?? ""} className={sel} aria-label="Round"><option value="">All rounds</option>{c.rounds.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select>
        <select name="course" defaultValue={f.course} className={sel} aria-label="Course"><option>MBBS</option><option>BDS</option></select>
        <select name="seatType" defaultValue={f.seatType ?? ""} className={sel} aria-label="Seat type"><option value="">All quotas</option>{c.seatTypes.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select>
        <select name="category" defaultValue={f.category ?? ""} className={sel} aria-label="Category"><option value="">All categories</option>{c.categories.map((x) => <option key={x.code} value={x.code}>{x.code}</option>)}</select>
        <select name="pwd" defaultValue={one(sp.pwd) ?? ""} className={sel} aria-label="PwD"><option value="">PwD + non-PwD</option><option value="N">Non-PwD</option><option value="Y">PwD</option></select>
        <select name="college" defaultValue={f.collegeId ?? ""} className={`${sel} max-w-60`} aria-label="College"><option value="">All colleges</option>{colleges.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>
      <p className="text-sm text-muted-foreground">{formatNumber(total)} rows{total > rows.length && ` · showing the first ${rows.length}; narrow the filters to see more`}</p>
      {rows.length === 0 ? <EmptyState title="No cutoff rows for these filters" description="Import a result file above." /> : (
        <CutoffRows rows={rows.map((r) => ({ id: r.id, college: r.college, seatType: r.seatType, category: r.category, pwd: r.pwd, opening: r.opening, closing: r.closing, round: r.round, year: r.year, batch: r.batchId }))} />
      )}
      <History entity="Cutoff" />
    </>
  );
}
