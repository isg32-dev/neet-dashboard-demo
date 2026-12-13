import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { LockedTeaser } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { CollegeActions } from "@/components/student/college-actions";
import { CsvButton } from "@/components/student/csv-button";
import { ExplorerFilters } from "@/components/student/explorer-filters";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { exploreCutoffs, getCounsellings, getCutoffYears, getSeatTotals, stateName } from "@/lib/data/catalog";
import { getCompare, getShortlist } from "@/lib/data/student";
import { COLLEGE_TYPE_LABEL, type Course } from "@/lib/data/types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Seat status" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const PER_PAGE = 25;

export default function Page(props: PageProps<"/app/seat-status">) {
  return (
    <Suspense fallback={<PageSkeleton rows={8} />}>
      <SeatStatus searchParams={props.searchParams} />
    </Suspense>
  );
}

async function SeatStatus({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access, profile } = await studentContext("/app/seat-status");
  const sp = await searchParams;
  const course: Course = one(sp.course) === "BDS" ? "BDS" : "MBBS";
  const header = <PageHeader title="Seat status" description="Seats and closing ranks for every college, by round, quota and category." />;
  const { totals, byState } = await getSeatTotals(course);
  const strip = (
    <StatGrid>
      <StatCard label="Colleges" value={formatNumber(totals.colleges)} />
      <StatCard label="Total seats" value={formatNumber(totals.total)} />
      <StatCard label="Govt seats" value={formatNumber(totals.govt)} />
      <StatCard label="Private seats" value={formatNumber(totals.private)} />
      <StatCard label="Deemed / Central" value={formatNumber(totals.deemedCentral)} />
    </StatGrid>
  );

  // Locked: only the totals strip (a real teaser) is sent; no cutoff rows are fetched.
  if (!access.can("seat_status"))
    return (
      <>
        {header}
        {strip}
        <LockedTeaser feature="Seat status" includedIn={["predictor", "companion"]} benefits={["Seats and colleges for every state", "Closing ranks by round, quota and category for 3 years", "Shortlist straight from the cutoff table"]} rows={6} />
      </>
    );

  const counsellings = (await getCounsellings()).filter((c) => c.active);
  const YEARS = await getCutoffYears();
  const c = counsellings.find((x) => x.code === one(sp.counselling)) ?? counsellings[0]!;
  const year = Number(one(sp.year)) || YEARS[YEARS.length - 1]!;
  const round = c.rounds.find((r) => r.code === one(sp.round))?.code ?? c.rounds[0]!.code;
  const seatType = c.seatTypes.find((s) => s.code === one(sp.seatType))?.code ?? c.seatTypes[0]!.code;
  const category = c.categories.find((x) => x.code === one(sp.category))?.code ?? (c.categories.some((x) => x.code === profile?.category) ? profile!.category : c.categories[0]!.code);
  const pwd = one(sp.pwd) === "1";
  const state = one(sp.state) || undefined;
  const mine = one(sp.mine) === "1" && profile?.rank ? profile.rank : undefined;
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const rows = await exploreCutoffs({ counselling: c.code, round, seatType, category, pwd, course, year, state, maxRank: mine });
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const shortlist = new Set((await getShortlist(user.id)).map((s) => s.collegeId));
  const compare = new Set(await getCompare(user.id));
  const qs = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string") p.set(k, v);
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    return `/app/seat-status?${p}`;
  };

  return (
    <>
      {header}
      <div className="flex flex-wrap items-center gap-2">
        {YEARS.slice().reverse().map((y) => (
          <Link key={y} href={qs({ year: String(y), page: null })} className={cn("rounded-full border px-3 py-1 text-xs font-medium", y === year ? "border-brand bg-brand-soft text-brand" : "border-border text-muted-foreground")}>{y}</Link>
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        {(["MBBS", "BDS"] as const).map((k) => (
          <Link key={k} href={qs({ course: k, page: null })} className={cn("rounded-full border px-3 py-1 text-xs font-medium", k === course ? "border-brand bg-brand-soft text-brand" : "border-border text-muted-foreground")}>{k}</Link>
        ))}
      </div>
      {strip}

      <Card className="gap-0 overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
            <tr>{["State", "Colleges", "Total seats", "Govt", "Private", "AIQ share"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {byState.map((s) => (
              <tr key={s.state} className={cn("border-t border-border", state === s.state && "bg-brand-soft/50")}>
                <td className="px-4 py-2.5"><Link href={qs({ state: state === s.state ? null : s.state, page: null })} className="font-medium hover:text-brand">{s.name}</Link></td>
                <td className="px-4 py-2.5 tabular-nums">{s.colleges}</td>
                <td className="px-4 py-2.5 tabular-nums">{formatNumber(s.total)}</td>
                <td className="px-4 py-2.5 tabular-nums">{formatNumber(s.govt)}</td>
                <td className="px-4 py-2.5 tabular-nums">{formatNumber(s.private)}</td>
                <td className="px-4 py-2.5 tabular-nums">{formatNumber(s.aiq)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold">Cutoff explorer</h2>
          <Link href="/app/predictors/college" className="text-sm font-medium text-brand">Need a personalised list? College predictor →</Link>
        </div>
        <ExplorerFilters
          counsellings={counsellings.map((x) => ({ code: x.code, name: x.name, rounds: x.rounds.map((r) => ({ code: r.code, name: r.name })), seatTypes: x.seatTypes.map((s) => ({ code: s.code, name: s.name })), categories: x.categories }))}
          value={{ counselling: c.code, round, seatType, category, pwd, mine: !!mine }}
          hasRank={!!profile?.rank}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>
            {formatNumber(rows.length)} colleges · {c.short} {round} {year} · {category}{pwd && " PwD"}{state && ` · ${stateName(state)}`}
            {state && <Link href={qs({ state: null })} className="ml-2 text-brand">Clear state</Link>}
          </span>
          {access.can("pdf_downloads") && rows.length > 0 && (
            <CsvButton filename={`cutoffs-${c.code}-${year}-${round}.csv`} headers={["College", "State", "Type", `Closing ${year}`, `Closing ${year - 1}`, `Closing ${year - 2}`, "Seats"]} rows={rows.map((r) => [r.name, stateName(r.state), COLLEGE_TYPE_LABEL[r.type], r.closing, r.prev[0], r.prev[1], r.seats])} />
          )}
        </div>
        {rows.length === 0 ? (
          <EmptyState title="No closing ranks for these filters" description="Try another round, seat type or category." />
        ) : (
          <Card className="gap-0 overflow-x-auto p-0">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
                <tr>{["College", "State", "Type", `Closing ${year}`, String(year - 1), String(year - 2), "Seats", ""].map((h, i) => <th key={i} className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.collegeId} className="border-t border-border">
                    <td className="max-w-72 px-4 py-2.5"><Link href={`/app/colleges/${r.slug}?tab=cutoffs`} className="block truncate font-medium hover:text-brand">{r.name}</Link></td>
                    <td className="px-4 py-2.5">{r.state}</td>
                    <td className="px-4 py-2.5">{COLLEGE_TYPE_LABEL[r.type]}</td>
                    <td className="px-4 py-2.5 font-semibold tabular-nums">{formatNumber(r.closing)}</td>
                    <td className="px-4 py-2.5 text-muted-foreground tabular-nums">{r.prev[0] != null ? formatNumber(r.prev[0]) : "—"}</td>
                    <td className="px-4 py-2.5 text-muted-foreground tabular-nums">{r.prev[1] != null ? formatNumber(r.prev[1]) : "—"}</td>
                    <td className="px-4 py-2.5 tabular-nums">{r.seats ?? "—"}</td>
                    <td className="px-4 py-2"><CollegeActions collegeId={r.collegeId} shortlisted={shortlist.has(r.collegeId)} comparing={compare.has(r.collegeId)} locked={false} size="icon" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {pages > 1 && (
          <nav className="flex items-center justify-center gap-2 text-sm" aria-label="Pages">
            {page > 1 && <Link href={qs({ page: String(page - 1) })} className="rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2">Previous</Link>}
            <span className="text-muted-foreground">Page {page} of {pages}</span>
            {page < pages && <Link href={qs({ page: String(page + 1) })} className="rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2">Next</Link>}
          </nav>
        )}
      </section>
    </>
  );
}
