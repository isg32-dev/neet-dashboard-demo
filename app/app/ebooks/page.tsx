import { BookOpen, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Cover } from "@/components/student/cover";
import { buttonVariants } from "@/components/ui/button";
import { studentContext } from "@/lib/auth/context";
import { getStates, stateName } from "@/lib/data/catalog";
import { getEbooksFor, type EbookView } from "@/lib/data/content";
import { now } from "@/lib/data/runtime";
import { EBOOK_TOPICS } from "@/lib/data/types";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Ebooks" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/app/ebooks">) {
  return (
    <Suspense fallback={<PageSkeleton rows={4} />}>
      <Ebooks searchParams={props.searchParams} />
    </Suspense>
  );
}

function EbookCard({ e, isNew }: { e: EbookView; isNew: boolean }) {
  return (
    <Link href={`/app/ebooks/${e.slug}`} className="group flex flex-col gap-2">
      <Cover hue={e.hue} title={e.title} sub={e.topic} image={e.thumbnail} className="aspect-[3/4] transition group-hover:-translate-y-0.5 group-hover:shadow-pop">
        {e.locked && <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-surface/90 text-fg"><Lock className="size-3.5" /></span>}
        {isNew && <span className="absolute top-2 left-2 rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-brand">NEW</span>}
      </Cover>
      <span className="line-clamp-2 text-sm font-medium group-hover:text-brand">{e.title}</span>
      <span className="text-xs text-muted-foreground">
        {e.states.length ? e.states.map(stateName).join(", ") : "All India"} · {e.pages} pages{e.freeSample && " · Free sample"}
      </span>
    </Link>
  );
}

async function Ebooks({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access } = await studentContext("/app/ebooks");
  const sp = await searchParams;
  const { items, recent } = await getEbooksFor(user.id, access.plan.slug, access.limit("ebooks"));
  const states = await getStates();
  const t = now().getTime();
  const isNew = (e: EbookView) => t - e.updatedAt.getTime() < 14 * 86400000;
  const q = one(sp.q)?.toLowerCase();
  const st = one(sp.state);
  const topic = one(sp.topic);
  const list = items.filter((e) => (!q || e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)) && (!st || e.states.includes(st)) && (!topic || e.topic === topic));
  const pinned = items.find((e) => e.pinned);
  const continueReading = recent.map((id) => items.find((e) => e.id === id)).filter((e): e is EbookView => !!e && !e.locked).slice(0, 4);
  const unlocked = access.limit("ebooks") === "all";

  return (
    <>
      <PageHeader title="Ebooks" description="Guides to eligibility, quotas, fees and every counselling." />
      {pinned && (
        <div className="flex flex-col gap-4 rounded-2xl bg-brand p-5 text-brand-fg sm:flex-row sm:items-center">
          <BookOpen className="size-8 shrink-0" />
          <div className="flex-1">
            <p className="text-lg font-semibold">{pinned.title}</p>
            <p className="text-sm opacity-85">{pinned.description}</p>
          </div>
          <Link href={`/app/ebooks/${pinned.slug}`} className={buttonVariants({ variant: "secondary" })}>{pinned.locked ? "Preview" : "Read now"}</Link>
        </div>
      )}
      {!unlocked && (
        <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm">
          Your plan includes the free samples. <Link href="/app/plan?highlight=companion" className="font-medium text-brand">Companion unlocks every ebook.</Link>
        </p>
      )}
      {continueReading.length > 0 && !q && !st && !topic && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Continue reading</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">{continueReading.map((e) => <EbookCard key={e.id} e={e} isNew={false} />)}</div>
        </section>
      )}
      <form className="flex flex-wrap gap-2" action="/app/ebooks">
        <input name="q" defaultValue={one(sp.q) ?? ""} placeholder="Search ebooks" className="h-9 min-w-56 flex-1 rounded-xl border border-border-strong bg-surface px-3 text-sm" aria-label="Search ebooks" />
        <select name="state" defaultValue={st ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="State">
          <option value="">All states</option>
          {states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
        </select>
        <select name="topic" defaultValue={topic ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Topic">
          <option value="">All topics</option>
          {EBOOK_TOPICS.map((x) => <option key={x}>{x}</option>)}
        </select>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>
      {list.length === 0 ? (
        <EmptyState icon={<BookOpen />} title="No ebooks match" action={{ label: "Clear filters", href: "/app/ebooks" }} />
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">{list.map((e) => <EbookCard key={e.id} e={e} isNew={isNew(e)} />)}</div>
      )}
      <p className="text-xs text-muted-foreground">Updated dates as of {formatDate(now())}.</p>
    </>
  );
}
