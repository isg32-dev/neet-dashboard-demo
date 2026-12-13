import { Building2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CollegeActions } from "@/components/student/college-actions";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getStates, listColleges, stateName } from "@/lib/data/catalog";
import { runCollegePrediction } from "@/lib/data/predictor";
import { getCompare, getShortlist } from "@/lib/data/student";
import { COLLEGE_TYPE_LABEL, type CollegeType, type Course } from "@/lib/data/types";
import { formatNumber, formatRupees } from "@/lib/format";
import type { Chance } from "@/lib/predictor/chance";

export const metadata: Metadata = { title: "Colleges" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const PER_PAGE = 18;
const field = "h-10 rounded-xl border border-border-strong bg-surface px-3 text-sm";

export default function Page(props: PageProps<"/app/colleges">) {
  return (
    <Suspense fallback={<PageSkeleton rows={6} />}>
      <Colleges searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Colleges({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access, profile } = await studentContext("/app/colleges");
  const sp = await searchParams;
  const q = one(sp.q) ?? "";
  const sort = (one(sp.sort) ?? "name") as "name" | "fee" | "seats" | "chance";
  const course = (one(sp.course) ?? "") as Course | "";
  const list = await listColleges({ q, state: one(sp.state), type: one(sp.type) as CollegeType | undefined, course, maxFee: Number(one(sp.maxFee)) || undefined, sort: sort === "chance" ? "name" : sort });
  const states = await getStates();
  // Chance badge from the student's rank on AIQ (best seat type per college).
  const chances = new Map<string, { chance: Chance; reason: string }>();
  if (profile?.rank) {
    const r = await runCollegePrediction({ rank: profile.rank, course: profile.course === "BDS" ? "BDS" : "MBBS", counselling: "MCC_AIQ", category: profile.category, pwd: profile.pwd, domicile: profile.domicile });
    for (const row of r.rows) chances.set(row.collegeId, { chance: row.chance, reason: row.reason });
  }
  const order: Record<Chance, number> = { good: 0, may: 1, tough: 2 };
  if (sort === "chance") list.sort((a, b) => (order[chances.get(a.id)?.chance ?? "tough"] ?? 3) - (order[chances.get(b.id)?.chance ?? "tough"] ?? 3));
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const shortlist = new Set((await getShortlist(user.id)).map((s) => s.collegeId));
  const compare = new Set(await getCompare(user.id));
  const locked = !access.can("shortlist_compare");
  const qs = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string") p.set(k, v);
    p.set("page", String(n));
    return `/app/colleges?${p}`;
  };

  return (
    <>
      <PageHeader title="Colleges" description="Every medical and dental college we have data for." />
      <form className="flex flex-wrap gap-2" action="/app/colleges">
        <input name="q" defaultValue={q} placeholder="Search by name, city or code" className={`${field} min-w-60 flex-1`} aria-label="Search colleges" />
        <select name="state" defaultValue={one(sp.state) ?? ""} className={field} aria-label="State">
          <option value="">All states</option>
          {states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
        </select>
        <select name="type" defaultValue={one(sp.type) ?? ""} className={field} aria-label="Type">
          <option value="">All types</option>
          {Object.entries(COLLEGE_TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select name="course" defaultValue={course} className={field} aria-label="Course">
          <option value="">MBBS + BDS</option>
          <option>MBBS</option>
          <option>BDS</option>
        </select>
        <select name="maxFee" defaultValue={one(sp.maxFee) ?? ""} className={field} aria-label="Fee">
          <option value="">Any fee</option>
          <option value="100000">Up to ₹1 lakh</option>
          <option value="500000">Up to ₹5 lakh</option>
          <option value="1500000">Up to ₹15 lakh</option>
        </select>
        <select name="sort" defaultValue={sort} className={field} aria-label="Sort">
          <option value="name">Sort: Name</option>
          <option value="fee">Sort: Fee</option>
          <option value="seats">Sort: Seats</option>
          {profile?.rank && <option value="chance">Sort: Chance</option>}
        </select>
        <button className="h-10 rounded-xl bg-brand px-4 text-sm font-medium text-brand-fg">Search</button>
      </form>
      <p className="text-sm text-muted-foreground">{formatNumber(list.length)} colleges{q && <> for “{q}”</>}</p>
      {shown.length === 0 ? (
        <EmptyState icon={<Building2 />} title="No colleges match" action={{ label: "Clear filters", href: "/app/colleges" }} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((c) => {
            const ch = chances.get(c.id);
            return (
              <Card key={c.id} className="gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/app/colleges/${c.slug}`} className="font-semibold leading-snug hover:text-brand">{c.name}</Link>
                  {ch && <ChanceBadge chance={ch.chance} reason={`AIQ: ${ch.reason}`} />}
                </div>
                <p className="text-sm text-muted-foreground">{c.city}, {stateName(c.stateCode)} · {COLLEGE_TYPE_LABEL[c.type]}{c.nirf && ` · NIRF #${c.nirf}`}</p>
                <dl className="grid grid-cols-3 gap-2 text-sm">
                  <div><dt className="text-xs text-subtle">MBBS</dt><dd className="font-medium tabular-nums">{c.seats.MBBS || "—"}</dd></div>
                  <div><dt className="text-xs text-subtle">BDS</dt><dd className="font-medium tabular-nums">{c.seats.BDS || "—"}</dd></div>
                  <div><dt className="text-xs text-subtle">Fee / yr</dt><dd className="font-medium tabular-nums">{c.fees[0] ? formatRupees(c.fees[0].tuition) : "—"}</dd></div>
                </dl>
                <div className="mt-auto pt-1"><CollegeActions collegeId={c.id} shortlisted={shortlist.has(c.id)} comparing={compare.has(c.id)} locked={locked} /></div>
              </Card>
            );
          })}
        </div>
      )}
      {pages > 1 && (
        <nav className="flex items-center justify-center gap-2 text-sm" aria-label="Pages">
          {page > 1 && <Link href={qs(page - 1)} className="rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2">Previous</Link>}
          <span className="text-muted-foreground">Page {page} of {pages}</span>
          {page < pages && <Link href={qs(page + 1)} className="rounded-lg border border-border px-3 py-1.5 hover:bg-surface-2">Next</Link>}
        </nav>
      )}
    </>
  );
}
