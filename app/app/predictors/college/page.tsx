import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { CollegeForm } from "@/components/predictor/college-form";
import { PredictorTabs } from "@/components/predictor/predictor-tabs";
import { ChanceBadge, CHANCE_LABEL } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LockedMoreRow } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CollegeActions } from "@/components/student/college-actions";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getCounsellings, stateName } from "@/lib/data/catalog";
import { getPredictorSettings, runCollegePrediction } from "@/lib/data/predictor";
import { getCompare, getShortlist } from "@/lib/data/student";
import { COLLEGE_TYPE_LABEL, type CollegeType, type Course } from "@/lib/data/types";
import { formatNumber, formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "College predictor" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/app/predictors/college">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CollegePredictor searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CollegePredictor({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access, profile } = await studentContext("/app/predictors/college");
  const sp = await searchParams;
  const counsellings = (await getCounsellings()).filter((c) => c.active);
  const aiqOnly = access.limit("college_predictor_counsellings") === "aiq_only";
  const limit = access.limit("college_predictor_results") === "top5" ? 5 : null;
  const rank = Number(one(sp.rank)) || profile?.rank || null;
  const counselling = counsellings.some((c) => c.code === one(sp.counselling)) ? one(sp.counselling)! : "MCC_AIQ";
  const course: Course = one(sp.course) === "BDS" ? "BDS" : (profile?.course === "BDS" ? "BDS" : "MBBS");
  const category = one(sp.category) ?? profile?.category ?? "GN";
  const pwd = one(sp.pwd) === "1" || (!sp.pwd && !!profile?.pwd);
  const tab = (["good", "may", "tough"] as const).find((t) => t === one(sp.tab)) ?? "good";
  const typeFilter = one(sp.type) as CollegeType | undefined;
  const stateFilter = one(sp.state);
  const q = one(sp.q)?.toLowerCase();
  const locked = aiqOnly && counselling !== "MCC_AIQ";
  const settings = await getPredictorSettings();

  const result = rank && !locked ? await runCollegePrediction({ rank, course, counselling, category, pwd, domicile: profile?.domicile ?? null }, limit) : null;
  const shortlist = new Set((await getShortlist(user.id)).map((s) => s.collegeId));
  const compare = new Set(await getCompare(user.id));
  const canShort = access.can("shortlist_compare");
  const rows = (result?.rows ?? []).filter((r) => r.chance === tab && (!typeFilter || r.type === typeFilter) && (!stateFilter || r.stateCode === stateFilter) && (!q || r.name.toLowerCase().includes(q)));
  const years = result?.rows[0] ? Object.keys(result.rows[0].byYear).sort().reverse() : [];
  const states = [...new Set((result?.rows ?? []).map((r) => r.stateCode))].sort();
  const base = new URLSearchParams(Object.entries({ rank: rank ? String(rank) : "", counselling, category, course, ...(pwd ? { pwd: "1" } : {}) }).filter(([, v]) => v));
  const href = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(base);
    for (const k of ["tab", "type", "state", "q"]) { const v = one(sp[k]); if (v) p.set(k, v); }
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    return `/app/predictors/college?${p}`;
  };

  return (
    <>
      <PageHeader title="College predictor" description="Colleges you can get at your rank, from the last 3 years of closing ranks." actions={<Link href="/app/predictors/history" className="text-sm font-medium text-brand">History</Link>} />
      <PredictorTabs active="college" />
      <CollegeForm
        initial={{ rank: rank ?? undefined, counselling, category, course, pwd }}
        domicile={profile?.domicile ?? null}
        counsellings={counsellings.map((c) => ({ code: c.code, name: c.name, locked: aiqOnly && c.code !== "MCC_AIQ", categories: c.categories }))}
      />

      {!rank ? (
        <EmptyState title="Enter your rank to see colleges" description={<>Don’t know it yet? <Link href="/app/predictors/rank" className="font-medium text-brand">Predict it from your score</Link>.</>} />
      ) : locked ? (
        <EmptyState title="State counsellings are part of the Predictor plan" action={{ label: "See plans", href: "/app/plan?highlight=predictor" }} />
      ) : result && !result.hasData ? (
        <EmptyState variant="soon" title="Cutoffs for this counselling aren't available yet" description="We'll notify you when they're added." />
      ) : result ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            {(["good", "may", "tough"] as const).map((g) => (
              <Link key={g} href={href({ tab: g })} scroll={false} aria-current={g === tab ? "true" : undefined} className={cn("flex flex-col gap-1 rounded-2xl border bg-surface p-4", g === tab ? "border-brand ring-2 ring-brand/15" : "border-border hover:border-border-strong")}>
                <ChanceBadge chance={g} className="self-start" />
                <span className="text-2xl font-bold tabular-nums">{result.counts[g]}</span>
                <span className="text-xs text-muted-foreground">{g === "good" ? `your rank ≤ ${settings.goodPct}% of the closing rank` : g === "may" ? `your rank ≤ ${settings.mayPct}% of it` : "closed well before your rank"}</span>
              </Link>
            ))}
          </div>

          <form className="flex flex-wrap items-center gap-2" action="/app/predictors/college">
            {[...base.entries()].map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            <input type="hidden" name="tab" value={tab} />
            <input name="q" defaultValue={one(sp.q) ?? ""} placeholder="Search in results" className="h-9 rounded-xl border border-border-strong bg-surface px-3 text-sm" />
            <select name="type" defaultValue={typeFilter ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="College type">
              <option value="">All types</option>
              {Object.entries(COLLEGE_TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <select name="state" defaultValue={stateFilter ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="State">
              <option value="">All states</option>
              {states.map((s) => <option key={s} value={s}>{stateName(s)}</option>)}
            </select>
            <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
            {(typeFilter || stateFilter || q) && <Link href={href({ type: null, state: null, q: null })} className="text-sm text-brand">Clear</Link>}
          </form>

          <Card className="gap-0 overflow-hidden p-0">
            {rows.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">No “{CHANCE_LABEL[tab]}” colleges{typeFilter || stateFilter || q ? " match these filters" : " at this rank"}.</p>
            ) : (
              <ul className="divide-y divide-border">
                {rows.map((r) => (
                  <li key={r.key}>
                    <details className="group">
                      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-3 px-5 py-3.5 hover:bg-surface-2/50 md:grid-cols-[minmax(0,2.2fr)_1fr_repeat(3,0.7fr)_auto_auto]">
                        <span className="flex min-w-0 flex-col">
                          <Link href={`/app/colleges/${r.slug}`} className="truncate text-sm font-medium hover:text-brand">{r.name}</Link>
                          <span className="text-xs text-muted-foreground">{r.city}, {stateName(r.stateCode)} · {COLLEGE_TYPE_LABEL[r.type]}{r.fee != null && ` · ${formatRupees(r.fee)}/yr`}</span>
                        </span>
                        <span className="text-xs text-muted-foreground max-md:hidden">{r.seatTypeName}</span>
                        {years.map((y) => (
                          <span key={y} className="text-sm tabular-nums max-md:hidden">
                            <span className="block text-[11px] text-subtle">{y}</span>
                            {r.byYear[y] != null ? formatNumber(r.byYear[y]!) : "—"}
                          </span>
                        ))}
                        <ChanceBadge chance={r.chance} reason={r.reason} />
                        <ChevronDown className="size-4 text-muted-foreground transition group-open:rotate-180 max-md:hidden" />
                      </summary>
                      <div className="flex flex-col gap-3 bg-surface-2/40 px-5 py-4">
                        <table className="w-full max-w-lg text-sm">
                          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-medium">Round</th>{years.map((y) => <th key={y} className="py-1 font-medium">{y}</th>)}</tr></thead>
                          <tbody>
                            {r.rounds.map((rd) => (
                              <tr key={rd.code} className="border-t border-border"><td className="py-1.5">{rd.code}</td>{years.map((y) => <td key={y} className="py-1.5 tabular-nums">{rd.byYear[y] != null ? formatNumber(rd.byYear[y]!) : "—"}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="flex flex-wrap items-center gap-3">
                          <CollegeActions collegeId={r.collegeId} shortlisted={shortlist.has(r.collegeId)} comparing={compare.has(r.collegeId)} locked={!canShort} />
                          {r.seats != null && <span className="text-xs text-muted-foreground">{r.seats} seats this year ({r.seatTypeName})</span>}
                          <Link href={`/app/colleges/${r.slug}`} className="text-sm font-medium text-brand">College page</Link>
                        </div>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <LockedMoreRow count={result.hidden[tab]} noun="colleges" />
          <p className="text-xs text-muted-foreground">{settings.disclaimer}</p>
        </div>
      ) : null}
    </>
  );
}
