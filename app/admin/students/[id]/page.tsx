import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { AssignPlanDrawer } from "@/components/admin/assign-plan";
import { History } from "@/components/admin/history";
import { StatusChip } from "@/components/admin/status-chip";
import { HeaderActions, PlanActions } from "@/components/admin/student-actions";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getSettings, getStudentDetail, getUsersById } from "@/lib/data/admin";
import { getCounsellings, stateName } from "@/lib/data/catalog";
import { now } from "@/lib/data/runtime";
import { formatDate, formatDateTime, formatNumber, isoDateIst } from "@/lib/format";

export const metadata: Metadata = { title: "Student" };

export default function Page(props: PageProps<"/admin/students/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Student params={props.params} />
    </Suspense>
  );
}

function Section({ id, title, children, action }: { id?: string; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Card id={id} className="scroll-mt-24 gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{title}</h2>{action}</div>
      {children}
    </Card>
  );
}

async function Student({ params }: { params: Promise<{ id: string }> }) {
  await staffContext();
  const { id } = await params;
  const d = await getStudentDetail(id);
  if (!d) notFound();
  const [users, settings, counsellings] = await Promise.all([getUsersById(), getSettings(), getCounsellings()]);
  const t = now();
  const p = d.profile;
  const facts: [string, React.ReactNode][] = p
    ? [
        ["NEET year", p.neetYear], ["Score", p.score ?? "—"], ["Rank", p.rank ? `${formatNumber(p.rank)} (${p.rankKind})` : "—"], ["Course", p.course],
        ["Category", p.category], ["PwD", p.pwd ? "Yes" : "No"], ["Domicile", stateName(p.domicile) || "—"], ["Gender", p.gender ?? "—"],
        ["Follows", p.preferredCounsellings.map((c) => counsellings.find((x) => x.code === c)?.short ?? c).join(", ") || "—"], ["Alerts", p.alerts], ["Onboarded", p.onboarded ? "Yes" : p.skippedOnboarding ? "Skipped" : "No"], ["Phone", d.user.phone ?? "—"],
      ]
    : [];
  return (
    <>
      <PageHeader
        crumb={{ label: "Students", href: "/admin/students" }}
        title={d.user.name}
        description={<>{d.user.email} · {d.user.method === "google" ? "Google" : "Email"} sign-in · joined {formatDate(d.user.joinedAt)} · last active {formatDateTime(d.user.lastActiveAt)} {d.user.blocked && <StatusChip status="blocked" className="ml-1" />}</>}
        actions={<HeaderActions id={d.user.id} blocked={d.user.blocked} method={d.user.method} />}
      />
      <div className="grid gap-5 xl:grid-cols-2">
        <Section
          id="plan"
          title="Plan"
          action={<AssignPlanDrawer userIds={[d.user.id]} today={isoDateIst(t)} defaultEnd={isoDateIst(new Date(t.getTime() + settings.defaultValidityDays * 86400000))} trigger={<Button size="sm">Assign plan</Button>} />}
        >
          {d.current ? (
            <div className="flex flex-col gap-1 text-sm">
              <p><StatusChip status={d.current.plan} /> from {formatDate(d.current.startsAt)} to {d.current.endsAt ? formatDate(d.current.endsAt) : "no expiry"}</p>
              <p className="text-muted-foreground">Assigned by {d.current.assignedBy ? users[d.current.assignedBy]?.name : "system"}{d.current.note && ` · “${d.current.note}”`}</p>
            </div>
          ) : <p className="text-sm text-muted-foreground">Free plan.</p>}
          <PlanActions id={d.user.id} hasPlan={!!d.current} />
          <h3 className="pt-2 text-xs font-medium text-muted-foreground">Plan history</h3>
          {d.history.length === 0 ? <p className="text-sm text-muted-foreground">No plan changes.</p> : (
            <ul className="flex flex-col gap-1 text-sm">
              {d.history.map((s) => (
                <li key={s.id} className="flex flex-wrap gap-x-2">
                  <StatusChip status={s.plan} />
                  <span>{formatDate(s.startsAt)} → {s.endsAt ? formatDate(s.endsAt) : "no expiry"}</span>
                  <span className="text-muted-foreground">by {s.assignedBy ? users[s.assignedBy]?.name : "system"}{s.note && ` · ${s.note}`}{s.revokedAt && ` · ended ${formatDate(s.revokedAt)}${s.revokeReason ? ` (${s.revokeReason})` : ""}`}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Profile" action={<span className="text-xs text-muted-foreground">Read-only</span>}>
          {p ? <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{facts.map(([k, v]) => <div key={k}><dt className="text-xs text-subtle">{k}</dt><dd className="text-sm font-medium capitalize">{v}</dd></div>)}</dl> : <p className="text-sm text-muted-foreground">No profile yet.</p>}
        </Section>

        <Section title="Predictions">
          {d.predictions.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p> : (
            <ul className="flex flex-col gap-1.5 text-sm">
              {d.predictions.map((x) => (
                <li key={x.id} className="flex flex-wrap justify-between gap-2">
                  <span>{x.kind === "rank" ? `Rank · score ${x.inputs.score} → ${formatNumber(x.summary.low)}–${formatNumber(x.summary.high)}` : `College · rank ${formatNumber(x.inputs.rank)} · ${x.inputs.counselling} · ${x.summary.good}/${x.summary.may}/${x.summary.tough}`}</span>
                  <span className="text-muted-foreground">{formatDateTime(x.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Shortlist">
          {d.shortlist.length === 0 ? <p className="text-sm text-muted-foreground">Empty.</p> : (
            <ol className="flex flex-col gap-1 text-sm">{d.shortlist.map((s, i) => <li key={s.collegeId}>{i + 1}. {s.college}{s.note && <span className="text-muted-foreground"> · {s.note}</span>}</li>)}</ol>
          )}
        </Section>

        <Section title="Requests & messages">
          {d.requests.length === 0 ? <p className="text-sm text-muted-foreground">No upgrade requests.</p> : (
            <ul className="flex flex-col gap-1.5 text-sm">{d.requests.map((r) => <li key={r.id} className="flex flex-wrap gap-2"><StatusChip status={r.status === "pending" ? "pending" : "draft"} label={r.status} /> {r.plan} · {formatDate(r.createdAt)}{r.message && ` · “${r.message}”`}{r.handledNote && <span className="text-muted-foreground">· {r.handledNote}</span>}</li>)}</ul>
          )}
        </Section>
      </div>
      <History entity="Subscription" entityId={d.user.id} />
    </>
  );
}
