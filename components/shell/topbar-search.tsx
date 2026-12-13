"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { searchAction } from "@/lib/actions/student";

type Hit = { href: string; title: string; sub: string };
type Results = { colleges: Hit[]; ebooks: Hit[]; videos: Hit[]; announcements: Hit[] };
const GROUPS: [keyof Results, string][] = [["colleges", "Colleges"], ["ebooks", "Ebooks"], ["videos", "Videos"], ["announcements", "Announcements"]];

/** Student top bar search: type-ahead grouped by type; Enter → /app/colleges?q= (02 top bar). */
export function TopbarSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Results | null>(null);
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(() => start(async () => setRes(await searchAction(q))), 200);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const any = res && q.trim().length >= 2 && GROUPS.some(([k]) => res[k].length);
  return (
    <div ref={box} className="relative w-full max-w-sm max-sm:hidden">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && q.trim()) { setOpen(false); router.push(`/app/colleges?q=${encodeURIComponent(q.trim())}`); }
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder="Search colleges, ebooks, videos…"
        aria-label="Search"
        className="h-9 w-full rounded-xl border border-border bg-surface-2/60 pr-3 pl-9 text-sm outline-none focus:border-brand focus:bg-surface"
      />
      {open && q.trim().length >= 2 && (
        <div className="absolute top-11 z-30 w-full rounded-2xl border border-border bg-popover p-2 shadow-pop">
          {!any && <p className="px-2 py-3 text-sm text-muted-foreground">No results for “{q}”.</p>}
          {res && GROUPS.map(([k, label]) =>
            res[k].length ? (
              <div key={k} className="py-1">
                <p className="px-2 pb-1 text-xs font-medium text-subtle">{label}</p>
                {res[k].map((h) => (
                  <Link key={h.href} href={h.href} onClick={() => setOpen(false)} className="flex flex-col rounded-lg px-2 py-1.5 hover:bg-surface-2">
                    <span className="truncate text-sm">{h.title}</span>
                    <span className="truncate text-xs text-muted-foreground">{h.sub}</span>
                  </Link>
                ))}
              </div>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}
