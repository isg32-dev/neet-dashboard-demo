import { ExternalLink, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LockCard } from "@/components/shared/locked";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { CollegeActions } from "@/components/student/college-actions";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getCollegeBySlug, getCollegeCutoffs, getCollegeSeats, getCounsellings, stateName } from "@/lib/data/catalog";
import { getEbooksFor, getVideosFor } from "@/lib/data/content";
import { runCollegePrediction } from "@/lib/data/predictor";
import { getCompare, getShortlist } from "@/lib/data/student";
import { COLLEGE_TYPE_LABEL } from "@/lib/data/types";
import { formatDate, formatNumber, formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "College" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const TABS = [["overview", "Overview"], ["seats", "Seats"], ["cutoffs", "Cutoffs"], ["fees", "Fees"], ["resources", "Resources"]] as const;

export default function Page(props: PageProps<"/app/colleges/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CollegeDetail params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CollegeDetail({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params;
  const { user, access, profile } = await studentContext(`/app/colleges/${slug}`);
  const college = await getCollegeBySlug(slug);
  if (!college) notFound();
  const sp = await searchParams;
  const tab = TABS.find(([k]) => k === one(sp.tab))?.[0] ?? "overview";
  const full = access.limit("college_pages") === "full";
  const [shortlist, compare, counsellings] = await Promise.all([getShortlist(user.id), getCompare(user.id), getCounsellings()]);
  const mine = profile?.rank
    ? (await runCollegePrediction({ rank: profile.rank, course: profile.course === "BDS" ? "BDS" : "MBBS", counselling: "MCC_AIQ", category: profile.category, pwd: profile.pwd, domicile: profile.domicile })).rows.find((r) => r.collegeId === college.id)
    : undefined;
  const tabHref = (t: string) => `/app/colleges/${slug}?tab=${t}`;
  const facts: [string, React.ReactNode][] = [
    ["MBBS seats", college.seats.MBBS || "—"],
    ["BDS seats", college.seats.BDS || "—"],
    ["Tuition / yr", college.fees[0] ? formatRupees(college.fees[0].tuition) : "—"],
    ["Hostel", college.hostel ? "Available" : "No"],
    ["Bond", college.bond ? `${formatRupees(college.bond.amount)} · ${college.bond.years} yrs` : "None"],
    ["Stipend", college.stipend ? `${formatRupees(college.stipend)}/month` : "—"],
    ["Hospital beds", college.beds ? formatNumber(college.beds) : "—"],
    ["NIRF", college.nirf ? `#${college.nirf}` : "Not ranked"],
  ];

  return (
    <>
      <div className="flex flex-col gap-4">
        <Link href="/app/colleges" className="text-[13px] text-muted-foreground hover:text-fg">Colleges</Link>
        <div className="flex flex-wrap items-start gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-soft text-xl font-bold text-brand">{(college.shortName ?? college.name).slice(0, 2).toUpperCase()}</div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">{college.name}</h1>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {college.city}, {stateName(college.stateCode)}</span>
              <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs font-medium text-fg">{COLLEGE_TYPE_LABEL[college.type]}</span>
              <span>Est. {college.established}</span>
              <span>{college.university}</span>
              <span className="text-xs">(demo college)</span>
            </p>
            {mine && <p className="flex items-center gap-2 text-sm">Your chance (AIQ): <ChanceBadge chance={mine.chance} reason={mine.reason} /></p>}
          </div>
          <CollegeActions collegeId={college.id} shortlisted={shortlist.some((s) => s.collegeId === college.id)} comparing={compare.includes(college.id)} locked={!access.can("shortlist_compare")} />
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-b border-border" aria-label="College sections">
        {TABS.map(([k, l]) => (
          <Link key={k} href={tabHref(k)} scroll={false} aria-current={k === tab ? "page" : undefined} className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap", k === tab ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-fg")}>{l}</Link>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Card className="gap-3 p-5">
            <h2 className="text-sm font-semibold">About</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{college.about}</p>
            <dl className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
              {facts.map(([k, v]) => <div key={k}><dt className="text-xs text-subtle">{k}</dt><dd className="text-sm font-medium">{v}</dd></div>)}
            </dl>
          </Card>
          <Card className="gap-2 p-5 text-sm">
            <h2 className="font-semibold">Contact</h2>
            <p className="text-muted-foreground">{college.address}</p>
            <p>{college.phone}</p>
            <p>{college.email}</p>
            <a href={college.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-brand">Website <ExternalLink className="size-3.5" /></a>
            <p className="pt-2 text-xs text-muted-foreground">Data updated {formatDate(college.updatedAt)}</p>
          </Card>
        </div>
      )}

      {tab === "seats" && <SeatsTab collegeId={college.id} full={full} totals={college.seats} counsellings={counsellings.map((c) => ({ code: c.code, short: c.short, seatTypes: c.seatTypes }))} />}
      {tab === "cutoffs" && <CutoffsTab collegeId={college.id} full={full} sp={sp} slug={slug} defaults={{ category: profile?.category ?? "GN" }} counsellings={counsellings.filter((c) => college.codes[c.code])} />}

      {tab === "fees" && (
        <Card className="gap-0 overflow-x-auto p-0">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
              <tr>{["Quota", "Tuition / yr", "Hostel / yr", "Other / yr", "Total / yr"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {college.fees.map((f) => (
                <tr key={f.quota} className="border-t border-border">
                  <td className="px-4 py-2.5 font-medium">{f.quota}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatRupees(f.tuition)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatRupees(f.hostel)}</td>
                  <td className="px-4 py-2.5 tabular-nums">{formatRupees(f.other)}</td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums">{formatRupees(f.tuition + f.hostel + f.other)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
            Fees for {college.feesYear}. {college.bond ? `Service bond: ${formatRupees(college.bond.amount)} or ${college.bond.years} years of service.` : "No service bond."} Check the official prospectus before paying.
          </p>
        </Card>
      )}

      {tab === "resources" && <ResourcesTab userId={user.id} plan={access.plan.slug} state={college.stateCode} ebooksLimit={access.limit("ebooks")} videosLimit={access.limit("videos")} />}
    </>
  );
}

async function SeatsTab({ collegeId, full, totals, counsellings }: { collegeId: string; full: boolean; totals: Record<string, number>; counsellings: { code: string; short: string; seatTypes: { code: string; name: string }[] }[] }) {
  if (!full)
    return (
      <div className="flex flex-col gap-4">
        <Card className="flex-row gap-8 p-5 text-sm"><span>MBBS seats <strong className="text-lg">{totals.MBBS || "—"}</strong></span><span>BDS seats <strong className="text-lg">{totals.BDS || "—"}</strong></span></Card>
        <LockCard feature="The seat matrix" includedIn={["predictor", "companion"]} benefits={["Seats by quota and category", "For every counselling the college is in", "Updated after every round"]} className="w-full p-5 shadow-card" />
      </div>
    );
  const seats = await getCollegeSeats(collegeId);
  if (seats.length === 0) return <EmptyState variant="soon" title="Seat matrix not published yet" />;
  const cats = [...new Set(seats.map((s) => s.category))];
  const groups = [...new Set(seats.map((s) => `${s.counselling}|${s.course}|${s.seatType}`))];
  return (
    <Card className="gap-0 overflow-x-auto p-0">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
          <tr><th className="px-4 py-2.5 font-medium">Counselling · course · quota</th>{cats.map((c) => <th key={c} className="px-3 py-2.5 font-medium">{c}</th>)}<th className="px-3 py-2.5 font-medium">PwD</th><th className="px-3 py-2.5 font-medium">Total</th></tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const [co, course, st] = g.split("|");
            const rows = seats.filter((s) => s.counselling === co && s.course === course && s.seatType === st);
            const c = counsellings.find((x) => x.code === co);
            return (
              <tr key={g} className="border-t border-border">
                <td className="px-4 py-2.5">{c?.short} · {course} · {c?.seatTypes.find((x) => x.code === st)?.name ?? st}</td>
                {cats.map((cat) => <td key={cat} className="px-3 py-2.5 tabular-nums">{rows.filter((r) => r.category === cat && !r.pwd).reduce((a, r) => a + r.seats, 0) || "—"}</td>)}
                <td className="px-3 py-2.5 tabular-nums">{rows.filter((r) => r.pwd).reduce((a, r) => a + r.seats, 0) || "—"}</td>
                <td className="px-3 py-2.5 font-semibold tabular-nums">{rows.reduce((a, r) => a + r.seats, 0)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

async function CutoffsTab({ collegeId, full, sp, slug, defaults, counsellings }: { collegeId: string; full: boolean; sp: SP; slug: string; defaults: { category: string }; counsellings: Awaited<ReturnType<typeof getCounsellings>> }) {
  if (counsellings.length === 0) return <EmptyState variant="soon" title="No cutoffs for this college yet" />;
  const c = full ? counsellings.find((x) => x.code === one(sp.counselling)) ?? counsellings[0]! : counsellings.find((x) => x.code === "MCC_AIQ") ?? counsellings[0]!;
  const category = full ? (c.categories.find((x) => x.code === (one(sp.category) ?? defaults.category))?.code ?? c.categories[0]!.code) : "GN";
  let cuts = await getCollegeCutoffs(collegeId, { counselling: c.code, category, pwd: false });
  const years = [...new Set(cuts.map((x) => x.year))].sort().reverse();
  if (!full) cuts = cuts.filter((x) => x.year === years[0] && x.round === "R1");
  const shownYears = full ? years : years.slice(0, 1);
  const seatTypes = [...new Set(cuts.map((x) => x.seatType))];
  const rounds = c.rounds.filter((r) => cuts.some((x) => x.round === r.code));
  const trend = shownYears.slice().reverse().map((y) => ({ y, v: cuts.find((x) => x.year === y && x.round === "R1" && x.seatType === seatTypes[0])?.closing ?? null }));
  const max = Math.max(1, ...trend.map((t) => t.v ?? 0));
  return (
    <div className="flex flex-col gap-4">
      {full && (
        <form className="flex flex-wrap gap-2" action={`/app/colleges/${slug}`}>
          <input type="hidden" name="tab" value="cutoffs" />
          <select name="counselling" defaultValue={c.code} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Counselling">
            {counsellings.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
          </select>
          <select name="category" defaultValue={category} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Category">
            {c.categories.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
          </select>
          <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
        </form>
      )}
      {cuts.length === 0 ? (
        <EmptyState title="No closing ranks for this category" />
      ) : (
        <>
          <Card className="gap-0 overflow-x-auto p-0">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-surface-2/60 text-left text-xs text-muted-foreground">
                <tr><th className="px-4 py-2.5 font-medium">Quota</th><th className="px-4 py-2.5 font-medium">Round</th>{shownYears.map((y) => <th key={y} className="px-4 py-2.5 font-medium">{y}</th>)}</tr>
              </thead>
              <tbody>
                {seatTypes.flatMap((st) =>
                  rounds.map((r) => (
                    <tr key={st + r.code} className="border-t border-border">
                      <td className="px-4 py-2.5">{c.seatTypes.find((x) => x.code === st)?.name ?? st}</td>
                      <td className="px-4 py-2.5">{r.name}</td>
                      {shownYears.map((y) => {
                        const v = cuts.find((x) => x.seatType === st && x.round === r.code && x.year === y)?.closing;
                        return <td key={y} className="px-4 py-2.5 tabular-nums">{v ? formatNumber(v) : "—"}</td>;
                      })}
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </Card>
          {full && trend.length > 1 && (
            <Card className="gap-3 p-5">
              <h3 className="text-sm font-semibold">R1 closing rank trend · {c.seatTypes.find((x) => x.code === seatTypes[0])?.name} · {category}</h3>
              <div className="flex h-36 items-end gap-6" role="img" aria-label={trend.map((t) => `${t.y}: ${t.v ?? "no data"}`).join(", ")}>
                {trend.map((t) => (
                  <div key={t.y} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="text-xs font-medium tabular-nums">{t.v ? formatNumber(t.v) : "—"}</span>
                    <div className="w-full max-w-16 rounded-t-lg bg-brand" style={{ height: `${((t.v ?? 0) / max) * 100}px` }} />
                    <span className="text-xs text-muted-foreground">{t.y}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {!full && <LockCard feature="All cutoffs" includedIn={["predictor", "companion"]} benefits={["Every round, quota and category", "3 years of closing ranks", "State counsellings too"]} className="w-full p-5 shadow-card" />}
        </>
      )}
    </div>
  );
}

async function ResourcesTab({ userId, plan, state, ebooksLimit, videosLimit }: { userId: string; plan: "free" | "predictor" | "companion"; state: string; ebooksLimit: string | null; videosLimit: string | null }) {
  const [books, vids] = await Promise.all([getEbooksFor(userId, plan, ebooksLimit), getVideosFor(userId, plan, videosLimit)]);
  const b = books.items.filter((e) => e.states.includes(state));
  const v = vids.videos.filter((x) => x.states.includes(state));
  if (b.length + v.length === 0) return <EmptyState title={`No resources for ${stateName(state)} yet`} action={{ label: "Browse ebooks", href: "/app/ebooks" }} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {b.map((e) => <Link key={e.id} href={`/app/ebooks/${e.slug}`} className="rounded-2xl border border-border bg-surface p-4 text-sm hover:border-brand"><span className="text-xs text-muted-foreground">Ebook{e.locked && " · Companion"}</span><p className="font-medium">{e.title}</p></Link>)}
      {v.map((x) => <Link key={x.id} href={`/app/videos/${x.id}`} className="rounded-2xl border border-border bg-surface p-4 text-sm hover:border-brand"><span className="text-xs text-muted-foreground">Video{x.locked && " · Companion"}</span><p className="font-medium">{x.title}</p></Link>)}
    </div>
  );
}
