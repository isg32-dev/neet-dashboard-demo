import type { Metadata } from "next";
import { Suspense } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LockedTeaser } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { AddColumn, CompareToolbar, RemoveColumn } from "@/components/student/compare-controls";
import { studentContext } from "@/lib/auth/context";
import { getCollegeCutoffs, getCollegesByIds, listColleges, stateName } from "@/lib/data/catalog";
import { runCollegePrediction } from "@/lib/data/predictor";
import { getCompare } from "@/lib/data/student";
import { COLLEGE_TYPE_LABEL } from "@/lib/data/types";
import { formatNumber, formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Compare colleges" };

export default function Page(props: PageProps<"/app/compare">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Compare searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Compare({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { user, access, profile } = await studentContext("/app/compare");
  const header = <PageHeader title="Compare colleges" description="Up to 4 colleges side by side." actions={<CompareToolbar />} />;
  if (!access.can("shortlist_compare"))
    return (
      <>
        <PageHeader title="Compare colleges" />
        <LockedTeaser feature="Compare" includedIn={["predictor", "companion"]} benefits={["Up to 4 colleges side by side", "Fees, bond, seats and closing ranks", "Your chance at each one"]} />
      </>
    );
  const sp = await searchParams;
  const raw = typeof sp.ids === "string" ? sp.ids.split(",").filter(Boolean) : await getCompare(user.id);
  const cols = (await getCollegesByIds(raw.slice(0, 4))).sort((a, b) => raw.indexOf(a.id) - raw.indexOf(b.id));
  const ids = cols.map((c) => c.id);
  const all = (await listColleges()).map((c) => ({ id: c.id, name: c.name }));
  if (cols.length === 0)
    return (
      <>
        {header}
        <EmptyState title="Pick colleges to compare" description="Use + Compare on any college, or add one here." action={<div className="w-72"><AddColumn ids={[]} options={all} /></div>} />
      </>
    );
  const category = profile?.category ?? "GN";
  const pred = profile?.rank ? await runCollegePrediction({ rank: profile.rank, course: profile.course === "BDS" ? "BDS" : "MBBS", counselling: "MCC_AIQ", category, pwd: profile.pwd, domicile: profile.domicile }) : null;
  const cutoffs = await Promise.all(cols.map((c) => getCollegeCutoffs(c.id, { counselling: "MCC_AIQ", category, pwd: false, course: "MBBS" })));
  const years = [...new Set(cutoffs.flat().map((x) => x.year))].sort().reverse();
  const r1 = (i: number, y: number) => cutoffs[i]!.filter((x) => x.year === y && x.round === "R1").sort((a, b) => a.closing - b.closing)[0]?.closing;
  const rows: [string, (i: number) => React.ReactNode][] = [
    ["Type", (i) => COLLEGE_TYPE_LABEL[cols[i]!.type]],
    ["Location", (i) => `${cols[i]!.city}, ${stateName(cols[i]!.stateCode)}`],
    ["Founded", (i) => cols[i]!.established],
    ["MBBS / BDS seats", (i) => `${cols[i]!.seats.MBBS || "—"} / ${cols[i]!.seats.BDS || "—"}`],
    ...(cols[0]!.fees.map((_, k) => [`Fee / yr (${cols[0]!.fees[k]!.quota})`, (i: number) => (cols[i]!.fees[k] ? formatRupees(cols[i]!.fees[k]!.tuition) : "—")]) as [string, (i: number) => React.ReactNode][]),
    ["Hostel fee / yr", (i) => (cols[i]!.fees[0] ? formatRupees(cols[i]!.fees[0]!.hostel) : "—")],
    ["Bond", (i) => (cols[i]!.bond ? `${formatRupees(cols[i]!.bond!.amount)} · ${cols[i]!.bond!.years} yrs` : "None")],
    ...years.map((y) => [`AIQ R1 closing ${y} (${category})`, (i: number) => { const v = r1(i, y); return v ? formatNumber(v) : "—"; }] as [string, (i: number) => React.ReactNode]),
    ["Your chance (AIQ)", (i) => { const r = pred?.rows.find((x) => x.collegeId === cols[i]!.id); return r ? <ChanceBadge chance={r.chance} reason={r.reason} /> : "—"; }],
    ["Hospital beds", (i) => (cols[i]!.beds ? formatNumber(cols[i]!.beds!) : "—")],
    ["NIRF", (i) => (cols[i]!.nirf ? `#${cols[i]!.nirf}` : "—")],
  ];
  const text = (n: React.ReactNode) => (typeof n === "string" || typeof n === "number" ? String(n) : null);
  return (
    <>
      {header}
      <div data-compare className="group overflow-x-auto rounded-2xl border border-border bg-surface shadow-card">
        <table className="w-full min-w-[720px] table-fixed text-sm">
          <thead>
            <tr>
              <th className="w-48 px-4 py-3" />
              {cols.map((c) => (
                <th key={c.id} className="px-4 py-3 text-left align-top">
                  <span className="flex items-start justify-between gap-2">
                    <a href={`/app/colleges/${c.slug}`} className="font-semibold leading-snug hover:text-brand">{c.name}</a>
                    <RemoveColumn ids={ids} id={c.id} />
                  </span>
                </th>
              ))}
              {cols.length < 4 && <th className="w-56 px-4 py-3 align-top"><AddColumn ids={ids} options={all} /></th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cell]) => {
              const vals = cols.map((_, i) => cell(i));
              const t = vals.map(text);
              const differs = t.every((x) => x !== null) && new Set(t).size > 1;
              return (
                <tr key={label} className={cn("border-t border-border", differs && "group-data-diff:bg-warn-soft/60")}>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">{label}</th>
                  {vals.map((v, i) => <td key={i} className="px-4 py-2.5">{v}</td>)}
                  {cols.length < 4 && <td />}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
