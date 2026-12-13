import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { LockCard } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Cover } from "@/components/student/cover";
import { EbookReader } from "@/components/student/ebook-reader";
import { studentContext } from "@/lib/auth/context";
import { stateName } from "@/lib/data/catalog";
import { getEbooksFor } from "@/lib/data/content";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Ebook" };

export default function Page(props: PageProps<"/app/ebooks/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Ebook params={props.params} />
    </Suspense>
  );
}

async function Ebook({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { user, access } = await studentContext(`/app/ebooks/${slug}`);
  const { items } = await getEbooksFor(user.id, access.plan.slug, access.limit("ebooks"));
  const e = items.find((x) => x.slug === slug);
  if (!e) notFound();
  const related = items.filter((x) => x.id !== e.id && (x.topic === e.topic || x.states.some((s) => e.states.includes(s)))).slice(0, 4);
  return (
    <>
      <PageHeader
        crumb={{ label: "Ebooks", href: "/app/ebooks" }}
        title={e.title}
        description={`${e.topic} · ${e.states.length ? e.states.map(stateName).join(", ") : "All India"} · ${e.pages} pages · updated ${formatDate(e.updatedAt)}${e.versionNote ? ` (${e.versionNote})` : ""}`}
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        {/* Locked: the file URL is never sent to the browser. */}
        {e.locked || !e.fileUrl ? (
          <div className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-surface p-8">
            <Cover hue={e.hue} title={e.title} sub={e.topic} image={e.thumbnail} sizes="160px" className="aspect-[3/4] w-40" />
            <p className="max-w-md text-center text-sm text-muted-foreground">{e.description}</p>
            <LockCard feature="This ebook" includedIn={["companion"]} benefits={["Every state and topic guide", "Read online or download", "Updated after every round"]} />
          </div>
        ) : (
          <EbookReader id={e.id} url={e.fileUrl} pages={e.filePages} allowDownload={e.allowDownload && (access.can("pdf_downloads") || e.freeSample)} title={e.title} />
        )}
        <aside className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">Related</h2>
          {related.length === 0 && <p className="text-sm text-muted-foreground">Nothing related yet.</p>}
          {related.map((r) => (
            <Link key={r.id} href={`/app/ebooks/${r.slug}`} className="flex gap-3 rounded-xl p-2 hover:bg-surface-2">
              <Cover hue={r.hue} title="" sub="" image={r.thumbnail} sizes="48px" className="h-16 w-12 shrink-0 p-0" />
              <span className="flex flex-col text-sm"><span className="line-clamp-2 font-medium">{r.title}</span><span className="text-xs text-muted-foreground">{r.locked ? "Companion" : `${r.pages} pages`}</span></span>
            </Link>
          ))}
        </aside>
      </div>
    </>
  );
}
