import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AssignPlanDrawer } from "@/components/admin/assign-plan";
import { DismissRequest, HandledToggle } from "@/components/admin/dashboard-widgets";
import { StatusChip } from "@/components/admin/status-chip";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getDashboard, getSettings } from "@/lib/data/admin";
import { now } from "@/lib/data/runtime";
import { formatDate, formatDateTime, formatNumber, isoDateIst } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("gap-3 p-5", className)}>
      <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">{title}</h2>{action}</div>
      {children}
    </Card>
  );
}

async function Dashboard() {
  await staffContext();
  const [d, settings] = await Promise.all([getDashboard(), getSettings()]);
  const t = now();
  const today = isoDateIst(t);
  const defaultEnd = isoDateIst(new Date(t.getTime() + settings.defaultValidityDays * 86400000));
  const attention = [
    ...d.attention.staleOpen.map((a) => ({ text: `“${a.title}” ended but is still listed as extended`, href: "/admin/applications" })),
    ...d.attention.broken.map((v) => ({ text: `Broken YouTube link: ${v.title}`, href: "/admin/videos" })),
    ...d.attention.oldDrafts.map((a) => ({ text: `Draft announcement: ${a.title}`, href: `/admin/announcements?edit=${a.id}` })),
    ...d.attention.needsRecording.map((w) => ({ text: `Add the recording for “${w.title}”`, href: "/admin/webinars" })),
  ];
  return (
    <>
      <PageHeader title="Dashboard" description={`As of ${formatDateTime(t)}`} />
      <StatGrid>
        <StatCard label="Total students" value={formatNumber(d.totals.students)} />
        <StatCard label="New this week" value={formatNumber(d.totals.newThisWeek)} />
        <StatCard label="Paid (P / C)" value={`${d.totals.predictor} / ${d.totals.companion}`} />
        <StatCard label="Expiring in 7 days" value={d.totals.expiring} tone={d.totals.expiring ? "warn" : undefined} />
        <StatCard label="Upgrade requests" value={d.totals.requests} tone={d.totals.requests ? "warn" : undefined} />
        <StatCard label="Unread messages" value={d.totals.messages} />
      </StatGrid>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Upgrade requests" action={<Link href="/admin/students" className="text-xs font-medium text-brand">All students</Link>}>
          {d.requests.length === 0 ? <p className="text-sm text-muted-foreground">No pending requests.</p> : (
            <ul className="flex flex-col divide-y divide-border">
              {d.requests.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/admin/students/${r.userId}`} className="text-sm font-medium hover:text-brand">{r.user.name}</Link>
                    <span className="text-xs text-muted-foreground">wants <strong className="capitalize">{r.plan}</strong> · contact by {r.contact} · {formatDate(r.createdAt)}</span>
                    {r.message && <span className="text-xs">“{r.message}”</span>}
                  </span>
                  <AssignPlanDrawer userIds={[r.userId]} today={today} defaultEnd={defaultEnd} initialPlan={r.plan} trigger={<Button size="sm">Assign</Button>} />
                  <DismissRequest id={r.id} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Data health" action={<span className="text-xs text-muted-foreground">rounds with cutoffs per year</span>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1.5 font-medium">Counselling</th>{d.health[0]?.years.map((y) => <th key={y.year} className="py-1.5 font-medium">{y.year}</th>)}<th className="py-1.5 font-medium">Updated</th></tr></thead>
              <tbody>
                {d.health.map((h) => (
                  <tr key={h.counselling + h.course} className="border-t border-border">
                    <td className="py-2">{h.short} · {h.course}</td>
                    {h.years.map((y) => (
                      <td key={y.year} className="py-2">
                        <Link href={`/admin/data/cutoffs?counselling=${h.counselling}&year=${y.year}&course=${h.course}`} className="flex items-center gap-1 hover:text-brand">
                          {y.rounds >= 3 ? <CheckCircle2 className="size-4 text-success" /> : <AlertTriangle className="size-4 text-warn" />} {y.rounds}
                        </Link>
                      </td>
                    ))}
                    <td className="py-2 text-xs text-muted-foreground">{h.updated ? formatDate(h.updated) : "seed data"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Content needing attention">
          {attention.length === 0 ? <p className="text-sm text-muted-foreground">All good.</p> : (
            <ul className="flex flex-col gap-2 text-sm">{attention.map((a, i) => <li key={i}><Link href={a.href} className="flex items-center gap-2 hover:text-brand"><AlertTriangle className="size-4 shrink-0 text-warn" /> {a.text}</Link></li>)}</ul>
          )}
        </Panel>

        <Panel title="Usage (last 30 days)">
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div><p className="text-xs text-muted-foreground">Predictions</p><p className="text-xl font-semibold">{formatNumber(d.usage.predictions)}</p></div>
            <div><p className="text-xs text-muted-foreground">Ebook opens</p><p className="text-xl font-semibold">{formatNumber(d.usage.ebookOpens)}</p></div>
            <div><p className="text-xs text-muted-foreground">Video plays</p><p className="text-xl font-semibold">{formatNumber(d.usage.videoPlays)}</p></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Most viewed colleges</p>
              {d.usage.topColleges.map((c) => <p key={c.name} className="flex justify-between gap-2 text-sm"><span className="truncate">{c.name}</span><span className="tabular-nums text-muted-foreground">{c.views}</span></p>)}
            </div>
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Top announcements (clicks)</p>
              {d.usage.topAnnouncements.map((a) => <p key={a.title} className="flex justify-between gap-2 text-sm"><span className="truncate">{a.title}</span><span className="tabular-nums text-muted-foreground">{a.clicks}</span></p>)}
            </div>
          </div>
        </Panel>

        <Panel title="Contact messages" className="xl:col-span-2">
          {d.messages.length === 0 ? <p className="text-sm text-muted-foreground">No messages.</p> : (
            <ul className="flex flex-col divide-y divide-border">
              {d.messages.map((m) => (
                <li key={m.id} className={cn("flex flex-wrap items-start gap-3 py-3", m.handled && "opacity-60")}>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-medium">{m.name} <span className="font-normal text-muted-foreground">· {m.email} · {formatDateTime(m.createdAt)}</span></span>
                    <span className="text-sm">{m.message}</span>
                  </span>
                  {m.handled && <StatusChip status="ok" label="Handled" />}
                  <a href={`mailto:${m.email}?subject=Re: your message to NEET Companion`} className="text-sm font-medium text-brand">Reply</a>
                  <HandledToggle id={m.id} handled={m.handled} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
