import { CalendarDays, List } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { OfficialLink, ReminderButton } from "@/components/student/reminder-button";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { countdown, STATUS_LABEL, TONE_CLASS } from "@/lib/countdown";
import { getCounsellings } from "@/lib/data/catalog";
import { getApplicationsFor, type ApplicationView } from "@/lib/data/content";
import { getSite } from "@/lib/data/admin";
import { now } from "@/lib/data/runtime";
import { APPLICATION_TYPE_LABEL, type ApplicationType } from "@/lib/data/types";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Applications & deadlines" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const TABS = [["open", "Open now"], ["closing", "Closing soon"], ["upcoming", "Upcoming"], ["closed", "Closed"]] as const;

export default function Page(props: PageProps<"/app/applications">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Applications searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Applications({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access, profile } = await studentContext("/app/applications");
  const sp = await searchParams;
  const t = now();
  const [all, counsellings, site] = await Promise.all([getApplicationsFor(user.id, access.plan.slug), getCounsellings(), getSite()]);
  const tab = TABS.find(([k]) => k === one(sp.tab))?.[0] ?? "open";
  const view = one(sp.view) === "calendar" ? "calendar" : "list";
  const follows = profile?.preferredCounsellings ?? [];
  const cParam = one(sp.c);
  const cFilter = cParam === "all" ? null : cParam ?? (follows.length ? "mine" : null);
  const type = one(sp.type) as ApplicationType | undefined;
  const filtered = all.filter((a) => (!cFilter || (cFilter === "mine" ? follows.includes(a.counselling) : a.counselling === cFilter)) && (!type || a.type === type));
  const inTab = (a: ApplicationView) => (tab === "open" ? a.status === "open" || a.status === "closing" : a.status === tab);
  const items = filtered.filter(inTab);
  const short = (code: string) => counsellings.find((c) => c.code === code)?.short ?? code;
  const qs = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string") p.set(k, v);
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    return `/app/applications?${p}`;
  };

  return (
    <>
      <PageHeader
        title="Applications & deadlines"
        description="Every registration, choice-filling window and result date in one place."
        actions={
          <div className="flex rounded-xl bg-surface-2 p-1">
            <Link href={qs({ view: null })} className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium", view === "list" ? "bg-surface shadow-card" : "text-muted-foreground")}><List className="size-4" /> List</Link>
            <Link href={qs({ view: "calendar" })} className={cn("flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium", view === "calendar" ? "bg-surface shadow-card" : "text-muted-foreground")}><CalendarDays className="size-4" /> Calendar</Link>
          </div>
        }
      />
      <form className="flex flex-wrap gap-2" action="/app/applications">
        {view === "calendar" && <input type="hidden" name="view" value="calendar" />}
        <input type="hidden" name="tab" value={tab} />
        <select name="c" defaultValue={cFilter ?? "all"} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Counselling">
          {follows.length > 0 && <option value="mine">My counsellings</option>}
          <option value="all">All counsellings</option>
          {counsellings.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        <select name="type" defaultValue={type ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Type">
          <option value="">All types</option>
          {Object.entries(APPLICATION_TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>

      {view === "calendar" ? (
        <Calendar items={filtered} month={one(sp.month)} day={one(sp.day)} qs={qs} short={short} now={t} />
      ) : (
        <>
          <nav className="flex gap-1 border-b border-border" aria-label="Status">
            {TABS.map(([k, l]) => {
              const n = filtered.filter((a) => (k === "open" ? a.status === "open" || a.status === "closing" : a.status === k)).length;
              return (
                <Link key={k} href={qs({ tab: k })} scroll={false} className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium", k === tab ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-fg")}>
                  {l} <span className="ml-1 rounded-full bg-surface-2 px-1.5 text-xs">{n}</span>
                </Link>
              );
            })}
          </nav>
          {items.length === 0 ? (
            <EmptyState title={tab === "open" ? site.emptyTexts.applications : "Nothing here"} />
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((a) => <AppCard key={a.id} a={a} short={short(a.counselling)} now={t} emails={access.can("email_alerts")} />)}
            </div>
          )}
        </>
      )}
    </>
  );
}

function AppCard({ a, short, now: t, emails }: { a: ApplicationView; short: string; now: Date; emails: boolean }) {
  const cd = countdown(a.startsAt, a.endsAt, a.status, t);
  return (
    <Card className="gap-3 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-brand-soft px-2 py-0.5 font-medium text-brand">{short}</span>
          <span className="text-muted-foreground">{APPLICATION_TYPE_LABEL[a.type]}{a.course !== "both" && ` · ${a.course}`}</span>
          {a.extended && <span className="rounded-full bg-info-soft px-2 py-0.5 font-medium text-info">Extended</span>}
        </div>
        <h3 className="font-semibold">{a.title}</h3>
        <p className="text-sm text-muted-foreground">
          {formatDateTime(a.startsAt)}{a.endsAt && <> → {formatDateTime(a.endsAt)}</>}
        </p>
        {a.note && <p className="text-sm">{a.note}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", TONE_CLASS[cd.tone])}>{a.status === "closed" ? STATUS_LABEL.closed : cd.label}</span>
        <div className="flex items-center gap-3">
          {a.officialUrl && <OfficialLink id={a.id} href={a.officialUrl} />}
          {a.status !== "closed" && a.endsAt && <ReminderButton id={a.id} on={a.reminded} />}
        </div>
        {a.reminded && <span className="text-xs text-muted-foreground">{emails ? "Email the day before it closes" : "In-app reminder"}</span>}
      </div>
    </Card>
  );
}

function Calendar({ items, month, day, qs, short, now: t }: { items: ApplicationView[]; month?: string; day?: string; qs: (p: Record<string, string | null>) => string; short: (c: string) => string; now: Date }) {
  const ist = (d: Date) => new Date(d.getTime() + 5.5 * 3600000);
  const today = ist(t);
  const [y, m] = month?.match(/^\d{4}-\d{2}$/) ? month.split("-").map(Number) as [number, number] : [today.getUTCFullYear(), today.getUTCMonth() + 1];
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const key = (d: Date) => ist(d).toISOString().slice(0, 10);
  const byDay = new Map<string, ApplicationView[]>();
  for (const a of items) for (const d of [a.startsAt, a.endsAt].filter(Boolean) as Date[]) byDay.set(key(d), [...(byDay.get(key(d)) ?? []), a]);
  const mm = (n: number) => String(n).padStart(2, "0");
  const prev = m === 1 ? `${y - 1}-12` : `${y}-${mm(m - 1)}`;
  const next = m === 12 ? `${y + 1}-01` : `${y}-${mm(m + 1)}`;
  const sel = day && byDay.get(day);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <Card className="gap-3 p-4">
        <div className="flex items-center justify-between">
          <Link href={qs({ month: prev, day: null })} className="rounded-lg px-2 py-1 text-sm hover:bg-surface-2">←</Link>
          <span className="font-semibold">{first.toLocaleString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })}</span>
          <Link href={qs({ month: next, day: null })} className="rounded-lg px-2 py-1 text-sm hover:bg-surface-2">→</Link>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const k = `${y}-${mm(m)}-${mm(i + 1)}`;
            const n = byDay.get(k)?.length ?? 0;
            const isToday = k === today.toISOString().slice(0, 10);
            return (
              <Link key={k} href={qs({ month: `${y}-${mm(m)}`, day: k })} scroll={false} className={cn("flex aspect-square flex-col items-center justify-center gap-1 rounded-xl text-sm hover:bg-surface-2", day === k && "bg-brand-soft text-brand", isToday && "ring-1 ring-brand")}>
                {i + 1}
                <span className="flex gap-0.5">{Array.from({ length: Math.min(n, 3) }, (_, j) => <span key={j} className="size-1.5 rounded-full bg-brand" />)}</span>
              </Link>
            );
          })}
        </div>
      </Card>
      <Card className="gap-3 p-4">
        <h2 className="text-sm font-semibold">{day ? formatDate(new Date(`${day}T00:00:00+05:30`)) : "Pick a day"}</h2>
        {!day ? <p className="text-sm text-muted-foreground">Days with a dot have a start or end date.</p> : !sel ? <p className="text-sm text-muted-foreground">Nothing on this day.</p> : sel.map((a) => (
          <div key={a.id} className="flex flex-col gap-0.5 border-t border-border pt-2 text-sm first:border-0 first:pt-0">
            <span className="text-xs text-muted-foreground">{short(a.counselling)} · {key(a.startsAt) === day ? "Starts" : "Ends"}</span>
            <span className="font-medium">{a.title}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}
