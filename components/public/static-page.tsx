import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getSite } from "@/lib/data/admin";
import type { SiteContent } from "@/lib/data/types";

async function Text({ page }: { page: keyof SiteContent["pages"] }) {
  const site = await getSite();
  return (
    <div className="flex flex-col gap-4 text-muted-foreground">
      {site.pages[page].split(/\n\s*\n/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
    </div>
  );
}

/** P8: admin-managed text (Admin → Site content → Pages & texts). */
export function StaticPage({ title, page, children }: { title: string; page: keyof SiteContent["pages"]; children?: React.ReactNode }) {
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      <Suspense fallback={<Skeleton className="h-24 w-full" />}>
        <Text page={page} />
      </Suspense>
      {children}
    </article>
  );
}
