import { BookOpen, Calendar, Megaphone, PlayCircle, Table2, Target } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { FaqList } from "@/components/public/faq-list";
import { PlanCards } from "@/components/public/plan-cards";
import { QuickRankBox } from "@/components/public/quick-rank-box";
import { RedirectSignedIn } from "@/components/public/redirect-signed-in";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { getPlans, getSite } from "@/lib/data/admin";
import { getCounsellings } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = { target: Target, table: Table2, calendar: Calendar, megaphone: Megaphone, book: BookOpen, play: PlayCircle };

/** P1 landing. All copy comes from Admin → Site content. */
export default function LandingPage() {
  return (
    <>
      <Suspense>
        <RedirectSignedIn to="/app" />
      </Suspense>
      <Suspense fallback={<div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-20 sm:px-6"><Skeleton className="h-12 w-2/3" /><Skeleton className="h-6 w-1/2" /><Skeleton className="h-40 w-full" /></div>}>
        <Landing />
      </Suspense>
    </>
  );
}

function DashboardMock() {
  return (
    <div aria-hidden className="hidden rotate-1 flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-pop lg:flex">
      <div className="flex items-center justify-between"><span className="text-sm font-semibold">Your colleges</span><span className="text-xs text-muted-foreground">sample</span></div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {(["good", "may", "tough"] as const).map((c) => <div key={c} className="flex flex-col items-center gap-1 rounded-xl bg-surface-2 p-2"><span className="text-lg font-bold">[n]</span><ChanceBadge chance={c} /></div>)}
      </div>
      {["[College]", "[College]", "[College]"].map((n, i) => (
        <div key={i} className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm"><span className="flex-1">{n}</span><ChanceBadge chance={(["good", "may", "tough"] as const)[i]!} /></div>
      ))}
      <div className="rounded-xl bg-warn-soft px-3 py-2 text-xs text-warn-fg">Choice filling closes in [n] days</div>
    </div>
  );
}

async function Landing() {
  const [site, plans, counsellings] = await Promise.all([getSite(), getPlans(), getCounsellings()]);
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:py-24">
        <div className="flex flex-col items-start gap-6">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">{site.hero.badge}</span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">{site.hero.headline}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">{site.hero.sub}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/rank-predictor" className={cn(buttonVariants({ size: "lg" }))}>Predict my rank (free)</Link>
            <Link href="/signup" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>Get started</Link>
          </div>
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-4 shadow-card"><QuickRankBox /></div>
        </div>
        <DashboardMock />
      </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6">
          {site.stats.map((s) => <div key={s.label} className="text-center"><div className="text-3xl font-bold text-brand">{s.value}</div><div className="text-sm text-muted-foreground">{s.label}</div></div>)}
        </div>
      </section>

      <div className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-16 sm:px-6">
        <section className="flex flex-col gap-5">
          <h2 className="text-2xl font-semibold">What you get</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {site.features.map((f) => {
              const Icon = ICONS[f.icon] ?? Target;
              return (
                <div key={f.title} className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-5 shadow-card">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" /></span>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <h2 className="text-2xl font-semibold">How it works</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {site.steps.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-2xl border border-border bg-surface p-5 shadow-card">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-brand-fg">{i + 1}</span>
                <div><h3 className="font-semibold">{s.title}</h3><p className="text-sm text-muted-foreground">{s.text}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Counsellings covered</h2>
          <div className="flex flex-wrap gap-2">
            {counsellings.map((c) => <span key={c.code} className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium">{c.name}</span>)}
            <span className="rounded-full border border-dashed border-border-strong px-3 py-1.5 text-sm text-muted-foreground">More states coming</span>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between"><h2 className="text-2xl font-semibold">Plans</h2><Link href="/pricing" className="text-sm font-medium text-brand">Compare plans →</Link></div>
          <PlanCards plans={plans} />
        </section>

        <FaqList faqs={site.faqs.filter((f) => f.page === "landing")} />

        <section className="flex flex-col items-center gap-4 rounded-2xl bg-brand px-6 py-12 text-center text-brand-fg">
          <h2 className="text-2xl font-semibold">{site.finalCta}</h2>
          <Link href="/signup" className={buttonVariants({ size: "lg", variant: "secondary" })}>Get started free</Link>
        </section>
      </div>
    </>
  );
}
