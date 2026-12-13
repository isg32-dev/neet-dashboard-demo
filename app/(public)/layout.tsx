import Link from "next/link";
import { Suspense } from "react";

import { Brand } from "@/components/shell/brand";
import { MaintenanceBanner } from "@/components/shell/maintenance-banner";
import { buttonVariants } from "@/components/ui/button";

const LINKS = [
  ["/rank-predictor", "Rank predictor"],
  ["/college-predictor", "College predictor"],
  ["/pricing", "Pricing"],
] as const;

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense>
        <MaintenanceBanner />
      </Suspense>
      <header className="sticky top-0 z-20 border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Brand />
          <nav className="hidden flex-1 gap-5 text-sm font-medium text-muted-foreground md:flex">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-fg">{label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex gap-2">
            <Link href="/login" className={buttonVariants({ variant: "ghost" })}>Sign in</Link>
            <Link href="/signup" className={buttonVariants()}>Get started</Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-7 text-sm text-muted-foreground sm:px-6">
          <span>NEET Companion. Not affiliated with NTA, MCC or any state authority.</span>
          <span className="flex flex-wrap gap-4">
            {["privacy", "terms", "refund", "disclaimer", "contact", "credits"].map((p) => (
              <Link key={p} href={`/${p}`} className="capitalize hover:text-fg">{p}</Link>
            ))}
          </span>
        </div>
      </footer>
    </>
  );
}
