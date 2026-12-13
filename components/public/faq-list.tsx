import { ChevronDown } from "lucide-react";

import type { Faq } from "@/lib/data/types";

/** Admin-managed FAQ accordion. `<details name>` keeps one item open at a time without JS. */
export function FaqList({ faqs, title = "Frequently asked questions" }: { faqs: Faq[]; title?: string }) {
  if (faqs.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="divide-y divide-border rounded-2xl border border-border bg-surface shadow-card">
        {faqs.map((f) => (
          <details key={f.id} name="faq" className="group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <p className="pt-2 text-sm text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
