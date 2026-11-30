"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { cn } from "@/lib/utils";
import type { NavGroup } from "./nav";
import { NavIcon } from "./nav-icon";

type Props = { groups: NavGroup[]; locked?: string[]; root: string };

/**
 * Active item = AI Compass style (brand-soft background, brand text). `locked` hrefs get a lock.
 * The current path is runtime data under Cache Components, so the links prerender without an
 * active state and the highlighted version streams in behind <Suspense>.
 */
export function SidebarNav(props: Props) {
  return (
    <Suspense fallback={<NavLinks {...props} pathname={null} />}>
      <NavWithPath {...props} />
    </Suspense>
  );
}

function NavWithPath(props: Props) {
  return <NavLinks {...props} pathname={usePathname()} />;
}

function NavLinks({ groups, locked = [], root, pathname }: Props & { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname != null && (href === root ? pathname === root : pathname === href || pathname.startsWith(href + "/"));
  return (
    <nav aria-label="Primary" className="flex flex-col gap-5">
      {groups.map((g, i) => (
        <div key={g.label ?? i} className="flex flex-col gap-1">
          {g.label && <span className="px-3 pb-1 text-xs font-medium text-subtle">{g.label}</span>}
          {g.items.map((n) => {
            const active = isActive(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-brand-soft text-brand" : "text-muted-foreground hover:bg-surface-2 hover:text-fg",
                )}
              >
                <NavIcon name={n.icon} />
                <span className="flex-1">{n.label}</span>
                {locked.includes(n.href) && <Lock className="size-3.5 text-subtle" aria-label="Locked on your plan" />}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
