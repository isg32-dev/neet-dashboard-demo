import { Menu } from "lucide-react";

import { Brand } from "./brand";

/**
 * Shared frame for /app and /admin (AI Compass user-shell layout): fixed 256px sidebar
 * on desktop, a disclosure menu on small screens. Session-dependent parts are passed in
 * already wrapped in <Suspense> so the frame itself prerenders.
 */
export function AppShell({
  brandHref,
  brandSub,
  nav,
  sidebarFooter,
  topbarRight,
  topbarLeft,
  banner,
  children,
}: {
  brandHref: string;
  brandSub?: string;
  nav: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  topbarRight: React.ReactNode;
  topbarLeft?: React.ReactNode;
  /** Full-width strip above the top bar (mock-mode demo bar, maintenance notice). */
  banner?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 py-5 lg:flex">
        <Brand href={brandHref} sub={brandSub} />
        <div className="flex-1">{nav}</div>
        {sidebarFooter}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {banner}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6">
          <details className="relative lg:hidden">
            <summary className="grid size-9 cursor-pointer list-none place-items-center rounded-xl border border-border-strong" aria-label="Menu">
              <Menu className="size-4" />
            </summary>
            <div className="absolute left-0 top-11 w-64 rounded-2xl border border-border bg-popover p-3 shadow-pop">{nav}</div>
          </details>
          <div className="lg:hidden">
            <Brand href={brandHref} />
          </div>
          {topbarLeft && <div className="flex flex-1 max-lg:hidden">{topbarLeft}</div>}
          <div className="ml-auto">{topbarRight}</div>
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
