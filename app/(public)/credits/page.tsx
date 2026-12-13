import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getImageLibrary } from "@/lib/data/content";

export const metadata: Metadata = { title: "Image credits" };

const LICENSE: Record<string, { name: string; url: (v: string | null) => string }> = {
  cc0: { name: "CC0", url: () => "https://creativecommons.org/publicdomain/zero/1.0/" },
  pdm: { name: "Public Domain Mark", url: () => "https://creativecommons.org/publicdomain/mark/1.0/" },
  by: { name: "CC BY", url: (v) => `https://creativecommons.org/licenses/by/${v ?? "4.0"}/` },
  "by-sa": { name: "CC BY-SA", url: (v) => `https://creativecommons.org/licenses/by-sa/${v ?? "4.0"}/` },
};

export default function Page() {
  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Image credits</h1>
      <p className="text-muted-foreground">Thumbnails for ebooks, videos and webinars are openly licensed photos, found through Openverse and cropped to fit. Thanks to the photographers below.</p>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <Credits />
      </Suspense>
    </article>
  );
}

async function Credits() {
  const images = await getImageLibrary();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {images.map((i) => {
        const l = LICENSE[i.license];
        return (
          <li key={i.file} className="flex gap-3 rounded-2xl border border-border bg-surface p-3 shadow-card">
            <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-surface-2"><Image src={i.file} alt="" fill sizes="96px" className="object-cover" /></span>
            <span className="flex min-w-0 flex-col text-sm">
              {i.source ? <a href={i.source} target="_blank" rel="noreferrer" className="truncate font-medium hover:text-brand">“{i.title}”</a> : <span className="truncate font-medium">“{i.title}”</span>}
              <span className="text-muted-foreground">by {i.creator}</span>
              <span className="text-xs text-muted-foreground">
                {l ? <a href={l.url(i.licenseVersion)} target="_blank" rel="noreferrer" className="underline hover:text-fg">{l.name}{i.license.startsWith("by") && i.licenseVersion ? ` ${i.licenseVersion}` : ""}</a> : i.license} · via {i.provider} · cropped
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
