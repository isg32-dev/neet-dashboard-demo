import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2, Circle, PlayCircle, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LockCard } from "@/components/shared/locked";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { studentContext } from "@/lib/auth/context";
import { getCounsellings, stateName } from "@/lib/data/catalog";
import { getAnnouncementsFor, getApplicationsFor, getEbooksFor, getVideosFor, getWebinars } from "@/lib/data/content";
import { runCollegePrediction } from "@/lib/data/predictor";
import { now } from "@/lib/data/runtime";
import { getLatest, getShortlist } from "@/lib/data/student";
import { countdown, TONE_CLASS } from "@/lib/countdown";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage(props: PageProps<"/app">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Home searchParams={props.searchParams} />
    </Suspense>
  );
}

function CardHead({ title, href, label = "View all" }: { title: string; href?: string; label?: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-sm font-semibold">{title}</h2>
      {href && <Link href={href} className="text-xs font-medium text-brand">{label}</Link>}
    </div>
  );
}

async function Home({ searchParams }: { searchParams: PageProps<"/app">["searchParams"] }) {
  const { user, access, profile } = await studentContext("/app");
  const sp = await searchParams;
  const t = now();
  const first = (user.name ?? user.email).split(" ")[0];
  const plan = access.plan;
  const rankPred = await getLatest(user.id, "rank");
  const follows = profile?.preferredCounsellings ?? ["MCC_AIQ"];
  const counsellings = await getCounsellings();
  const options = counsellings.filter((c) => c.code === "MCC_AIQ" || follows.includes(c.code) || c.stateCode === profile?.domicile);
  const aiqOnly = access.limit("college_predictor_counsellings") === "aiq_only";
  const selected = typeof sp.c === "string" && options.some((o) => o.code === sp.c) ? sp.c : "MCC_AIQ";
  const selLocked = aiqOnly && selected !== "MCC_AIQ";
  const rank = profile?.rank ?? null;
  const course = profile?.course === "BDS" ? "BDS" : "MBBS";
  const prediction =
    rank && !selLocked
      ? await runCollegePrediction({ rank, course, counselling: selected, category: profile!.category, pwd: profile!.pwd, domicile: profile!.domicile }, null)
      : null;
  const apps = (await getApplicationsFor(user.id, plan.slug)).filter((a) => follows.includes(a.counselling));
  const deadlines = apps.filter((a) => a.status !== "closed" && a.type !== "schedule").slice(0, 5);
  const schedule = apps.filter((a) => a.type === "schedule" && a.status !== "closed");
  const news = (await getAnnouncementsFor(user.id, plan.slug)).filter((a) => a.counsellings.some((c) => follows.includes(c))).slice(0, 5);
  const shortlist = access.can("shortlist_compare") ? (await getShortlist(user.id)).slice(0, 5) : [];
  const aiq = rank ? await runCollegePrediction({ rank, course, counselling: "MCC_AIQ", category: profile!.category, pwd: profile!.pwd, domicile: profile!.domicile }) : null;
  const shortRows = shortlist.map((s) => ({ s, row: aiq?.rows.find((r) => r.collegeId === s.collegeId) }));
  const learn = await (async () => {
    const vids = await getVideosFor(user.id, plan.slug, access.limit("videos"));
    if (plan.slug === "companion") {
      const books = await getEbooksFor(user.id, plan.slug, access.limit("ebooks"));
      const book = books.items.find((b) => b.id === books.recent[0]) ?? books.items.find((b) => b.pinned);
      const vid = vids.videos.find((v) => v.id === vids.lastPlayed) ?? vids.videos[1];
      const web = (await getWebinars(user.id)).find((w) => !w.past);
      return { book, vid, web, free: [] as typeof vids.videos };
    }
    return { book: undefined, vid: undefined, web: undefined, free: vids.videos.filter((v) => v.free && v.status === "ok").slice(0, 2) };
  })();
  const sp1 = rank ? `rank=${rank}&counselling=${selected}&category=${encodeURIComponent(profile!.category)}&course=${course}` : "";
  const daysLeft = plan.endsAt ? Math.ceil((plan.endsAt.getTime() - t.getTime()) / 86400000) : null;
  const checklist = [
    { done: !!profile?.onboarded, label: "Complete profile", href: "/app/onboarding" },
    { done: !!rankPred, label: "Predict rank", href: "/app/predictors/rank" },
    { done: !!(await getLatest(user.id, "college")), label: "Predict colleges", href: "/app/predictors/college" },
    { done: shortlist.length >= 3, label: "Shortlist 3 colleges", href: "/app/shortlist" },
    { done: follows.length > 1, label: "Choose alert states", href: "/app/profile#preferences" },
  ];
  const firstVisit = !profile?.onboarded && !rankPred;

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Greeting + profile strip */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Hi {first}</h1>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {profile?.score != null && <span>Score {profile.score}</span>}
            {rank && <span>Rank ~{formatNumber(rank)} {profile?.rankKind && <span className="text-xs">({profile.rankKind})</span>}</span>}
            {profile?.category && <span>{profile.category}</span>}
            {profile?.domicile && <span>Domicile {profile.domicile}</span>}
            <Link href="/app/profile" className="font-medium text-brand">Edit</Link>
          </p>
        </div>
      </div>
      {!rank && (
        <Link href="/app/onboarding" className="flex items-center gap-2 rounded-2xl border border-warn/40 bg-warn-soft px-4 py-3 text-sm text-warn-fg">
          <AlertTriangle className="size-4" /> Add your rank to get college predictions <ArrowRight className="ml-auto size-4" />
        </Link>
      )}
      {daysLeft != null && daysLeft <= 7 && (
        <Link href="/app/plan" className="flex items-center gap-2 rounded-2xl border border-info/30 bg-info-soft px-4 py-3 text-sm text-info">
          Your {plan.name} plan ends on {formatDate(plan.endsAt!)} ({daysLeft} days left) <ArrowRight className="ml-auto size-4" />
        </Link>
      )}

      {firstVisit ? (
        <Card className="gap-4 p-5">
          <CardHead title="Get started" />
          <ul className="flex flex-col gap-2">
            {checklist.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm hover:bg-surface-2">
                  {c.done ? <CheckCircle2 className="size-4 text-success" /> : <Circle className="size-4 text-subtle" />}
                  <span className={cn(c.done && "text-muted-foreground line-through")}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-5">
            {/* 2. Rank card */}
            <Card className="gap-3 p-5">
              <CardHead title="My rank" href="/app/predictors/history" label="History" />
              {rankPred ? (
                <>
                  <p className="text-3xl font-bold tracking-tight tabular-nums">
                    {formatNumber(rankPred.summary.low)} – {formatNumber(rankPred.summary.high)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {rankPred.summary.percentile != null && <>Percentile ~{rankPred.summary.percentile} · </>}
                    Predicted {formatDateTime(rankPred.createdAt)} from score {rankPred.inputs.score}
                    {profile?.rankKind === "official" && <> · Official rank {formatNumber(profile.rank!)}</>}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No rank prediction yet.</p>
              )}
              <div className="flex flex-wrap gap-2">
                <Link href="/app/predictors/rank" className={buttonVariants({ size: "sm" })}>{rankPred ? "Re-predict" : "Predict my rank"}</Link>
                <Link href="/app/predictors/rank#actual" className={buttonVariants({ size: "sm", variant: "outline" })}>Enter actual rank</Link>
              </div>
            </Card>

            {/* 3. College chances */}
            <Card className="gap-3 p-5">
              <CardHead title="My college chances" href={`/app/predictors/college?${sp1}`} label="Open predictor" />
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Counselling">
                {options.map((o) => (
                  <Link
                    key={o.code}
                    href={`/app?c=${o.code}`}
                    scroll={false}
                    aria-selected={o.code === selected}
                    role="tab"
                    className={cn("rounded-full border px-3 py-1 text-xs font-medium", o.code === selected ? "border-brand bg-brand-soft text-brand" : "border-border text-muted-foreground hover:bg-surface-2")}
                  >
                    {o.short}
                    {aiqOnly && o.code !== "MCC_AIQ" && " 🔒"}
                  </Link>
                ))}
              </div>
              {!rank ? (
                <Link href="/app/predictors/college" className={buttonVariants({ size: "sm", className: "self-start" })}>Predict my colleges</Link>
              ) : selLocked ? (
                <p className="text-sm text-muted-foreground">State counsellings are part of the Predictor plan. <Link href="/app/plan?highlight=predictor" className="font-medium text-brand">See plans</Link></p>
              ) : prediction && prediction.hasData ? (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    {(["good", "may", "tough"] as const).map((g) => {
                      const total = prediction.counts.good + prediction.counts.may + prediction.counts.tough || 1;
                      return (
                        <Link key={g} href={`/app/predictors/college?${sp1}&tab=${g}`} className="flex flex-col gap-2 rounded-xl border border-border p-3 hover:border-brand">
                          <ChanceBadge chance={g} className="self-start" />
                          <span className="text-2xl font-bold tabular-nums">{prediction.counts[g]}</span>
                          <span className="h-1.5 rounded-full bg-surface-2">
                            <span className={cn("block h-full rounded-full", g === "good" ? "bg-success" : g === "may" ? "bg-warn" : "bg-subtle")} style={{ width: `${(prediction.counts[g] / total) * 100}%` }} />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  {access.limit("college_predictor_results") === "top5" && (
                    <p className="text-xs text-muted-foreground">Free plan shows the top 5 per group. <Link href="/app/plan?highlight=predictor" className="font-medium text-brand">See the full list</Link></p>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Cutoffs for this counselling aren’t available yet.</p>
              )}
            </Card>

            {/* 6. Announcements */}
            <Card className="gap-3 p-5">
              <CardHead title="Latest announcements" href="/app/announcements" />
              {news.length === 0 ? (
                <p className="text-sm text-muted-foreground">No announcements for your counsellings yet.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {news.map((a) => (
                    <li key={a.id}>
                      <Link href={`/app/announcements?id=${a.id}`} className="flex items-start gap-2.5 py-2.5">
                        <span className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", a.read ? "bg-transparent" : "bg-brand")} />
                        <span className="flex min-w-0 flex-col">
                          <span className={cn("truncate text-sm", !a.read && "font-semibold")}>{a.title}</span>
                          <span className="text-xs text-muted-foreground">
                            {a.counsellings.map((c) => counsellings.find((x) => x.code === c)?.short ?? c).join(", ")} · {formatDate(a.publishedAt!)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="flex flex-col gap-5">
            {/* 4. Deadlines */}
            <Card className="gap-3 p-5">
              <CardHead title="Deadlines" href="/app/applications" />
              {deadlines.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {deadlines.map((a) => {
                    const cd = countdown(a.startsAt, a.endsAt, a.status, t);
                    return (
                      <li key={a.id} className="flex items-start justify-between gap-3">
                        <span className="flex min-w-0 flex-col">
                          <span className="text-sm font-medium">{a.title}</span>
                          <span className="text-xs text-muted-foreground">{counsellings.find((c) => c.code === a.counselling)?.short} · {a.endsAt ? `till ${formatDate(a.endsAt)}` : formatDate(a.startsAt)}</span>
                        </span>
                        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", TONE_CLASS[cd.tone])}>{cd.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* 5. Counselling schedule */}
            <Card className="gap-3 p-5">
              <CardHead title="Counselling schedule" />
              {schedule.length === 0 ? (
                <p className="text-sm text-muted-foreground">No schedule published for your counsellings yet.</p>
              ) : (
                schedule.map((a) => (
                  <p key={a.id} className="text-sm">
                    <strong className="font-semibold">{counsellings.find((c) => c.code === a.counselling)?.short}:</strong> {a.note}{" "}
                    <span className="text-muted-foreground">· {formatDate(a.startsAt)}{a.endsAt && ` – ${formatDate(a.endsAt)}`}</span>
                  </p>
                ))
              )}
            </Card>

            {/* 8. Shortlist preview */}
            {access.can("shortlist_compare") ? (
              <Card className="gap-3 p-5">
                <CardHead title="My shortlist" href="/app/shortlist" />
                {shortRows.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Shortlist colleges from the predictor or seat status.</p>
                ) : (
                  <ol className="flex flex-col gap-2">
                    {shortRows.map(({ s, row }, i) => (
                      <li key={s.collegeId} className="flex items-center gap-2 text-sm">
                        <span className="w-4 text-xs text-subtle">{i + 1}</span>
                        <span className="flex-1 truncate">{row?.name ?? s.collegeId}</span>
                        {row ? <ChanceBadge chance={row.chance} reason={row.reason} /> : <span className="text-xs text-muted-foreground">State quota</span>}
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            ) : (
              <LockCard feature="Shortlist" includedIn={["predictor", "companion"]} benefits={["Save colleges from any list", "Order them into your own priority list", "Compare up to 4 side by side"]} className="w-full p-5 shadow-card" />
            )}

            {/* 7. Continue learning */}
            <Card className="gap-3 p-5">
              <CardHead title="Continue learning" href="/app/videos" />
              {plan.slug === "companion" ? (
                <div className="flex flex-col gap-2">
                  {learn.book && <Link href={`/app/ebooks/${learn.book.slug}`} className="flex items-center gap-2 text-sm hover:text-brand"><BookOpen className="size-4 text-muted-foreground" /> {learn.book.title}</Link>}
                  {learn.vid && <Link href={`/app/videos/${learn.vid.id}`} className="flex items-center gap-2 text-sm hover:text-brand"><PlayCircle className="size-4 text-muted-foreground" /> {learn.vid.title}</Link>}
                  {learn.web && <Link href={`/app/webinars/${learn.web.id}`} className="flex items-center gap-2 text-sm hover:text-brand"><Video className="size-4 text-muted-foreground" /> Webinar: {learn.web.title} · {formatDateTime(learn.web.startsAt)}</Link>}
                </div>
              ) : learn.free.length ? (
                learn.free.map((v) => <Link key={v.id} href={`/app/videos/${v.id}`} className="flex items-center gap-2 text-sm hover:text-brand"><PlayCircle className="size-4 text-muted-foreground" /> {v.title}</Link>)
              ) : (
                <EmptyState title="Nothing yet" />
              )}
            </Card>
          </div>
        </div>
      )}
      {profile?.domicile && <p className="sr-only">Domicile {stateName(profile.domicile)}</p>}
    </div>
  );
}
