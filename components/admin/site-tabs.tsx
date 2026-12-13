import Link from "next/link";

import { cn } from "@/lib/utils";

const TABS = [["landing", "Landing"], ["faqs", "FAQs"], ["pages", "Pages & texts"], ["emails", "Email templates"]] as const;

export function SiteTabs({ active }: { active: (typeof TABS)[number][0] }) {
  return (
    <nav className="flex gap-1 overflow-x-auto border-b border-border">
      {TABS.map(([k, l]) => <Link key={k} href={`/admin/site/${k}`} className={cn("-mb-px border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap", active === k ? "border-brand text-brand" : "border-transparent text-muted-foreground hover:text-fg")}>{l}</Link>)}
    </nav>
  );
}
