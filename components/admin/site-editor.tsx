"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveSiteAction } from "@/lib/actions/admin";
import type { Faq, SiteContent } from "@/lib/data/types";
import { EditorFooter, Field, sel } from "./fields";
import { useRun } from "./use-run";

function Rows<T>({ items, onChange, blank, render }: { items: T[]; onChange: (x: T[]) => void; blank: T; render: (it: T, set: (p: Partial<T>) => void) => React.ReactNode }) {
  const move = (i: number, d: number) => { const n = items.slice(); const [x] = n.splice(i, 1); n.splice(i + d, 0, x!); onChange(n); };
  return (
    <div className="flex flex-col gap-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-2 rounded-xl border border-border p-3">
          <div className="grid flex-1 gap-2">{render(it, (p) => onChange(items.map((x, j) => (j === i ? { ...x, ...p } : x))))}</div>
          <div className="flex flex-col">
            <Button size="sm" variant="ghost" aria-label="Up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp /></Button>
            <Button size="sm" variant="ghost" aria-label="Down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown /></Button>
            <Button size="sm" variant="ghost" aria-label="Remove" onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 /></Button>
          </div>
        </div>
      ))}
      <Button size="sm" variant="outline" className="self-start" onClick={() => onChange([...items, structuredClone(blank)])}><Plus /> Add</Button>
    </div>
  );
}

const ICONS = ["target", "table", "calendar", "megaphone", "book", "play"];
const PAGES = { privacy: "Privacy policy", terms: "Terms of use", refund: "Refund policy", disclaimer: "Disclaimer", contact: "Contact page text" } as const;
const FAQ_PAGES: Record<Faq["page"], string> = { landing: "Landing", rank: "Rank predictor", college: "College predictor", pricing: "Pricing" };

/** A17: landing / faqs / pages share one SiteContent record; each section saves the whole record. */
export function SiteEditor({ initial, section }: { initial: SiteContent; section: "landing" | "faqs" | "pages" }) {
  const [s, setS] = useState(initial);
  const [pending, run] = useRun();
  const set = (p: Partial<SiteContent>) => setS({ ...s, ...p });
  return (
    <div className="flex flex-col gap-5">
      {section === "landing" && (
        <>
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">Hero</h2>
            <Field label="Badge"><Input value={s.hero.badge} onChange={(e) => set({ hero: { ...s.hero, badge: e.target.value } })} placeholder="NEET UG counselling 2027" /></Field>
            <Field label="Headline"><Input value={s.hero.headline} onChange={(e) => set({ hero: { ...s.hero, headline: e.target.value } })} placeholder="Know your rank, your colleges and every deadline." /></Field>
            <Field label="Sub-text"><Textarea value={s.hero.sub} onChange={(e) => set({ hero: { ...s.hero, sub: e.target.value } })} placeholder="One or two sentences" /></Field>
          </Card>
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">Stats</h2>
            <p className="text-xs text-muted-foreground">Only real numbers. Use [PLACEHOLDER] until the figure is known.</p>
            <Rows items={s.stats} onChange={(stats) => set({ stats })} blank={{ label: "", value: "" }} render={(it, u) => <div className="grid grid-cols-2 gap-2"><Input value={it.value} onChange={(e) => u({ value: e.target.value })} placeholder="e.g. 700+" aria-label="Value" /><Input value={it.label} onChange={(e) => u({ label: e.target.value })} placeholder="e.g. Colleges covered" aria-label="Label" /></div>} />
          </Card>
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">Feature cards</h2>
            <Rows items={s.features} onChange={(features) => set({ features })} blank={{ title: "", text: "", icon: "target" }} render={(it, u) => (
              <>
                <div className="grid grid-cols-[1fr_140px] gap-2"><Input value={it.title} onChange={(e) => u({ title: e.target.value })} placeholder="Title" aria-label="Title" /><select value={it.icon} onChange={(e) => u({ icon: e.target.value })} className={sel} aria-label="Icon">{ICONS.map((i) => <option key={i}>{i}</option>)}</select></div>
                <Input value={it.text} onChange={(e) => u({ text: e.target.value })} placeholder="One line" aria-label="Text" />
              </>
            )} />
          </Card>
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">How it works</h2>
            <Rows items={s.steps} onChange={(steps) => set({ steps })} blank={{ title: "", text: "" }} render={(it, u) => <div className="grid grid-cols-2 gap-2"><Input value={it.title} onChange={(e) => u({ title: e.target.value })} placeholder="Step title" aria-label="Title" /><Input value={it.text} onChange={(e) => u({ text: e.target.value })} placeholder="One line" aria-label="Text" /></div>} />
          </Card>
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">Final call to action and pricing note</h2>
            <Field label="Final CTA"><Input value={s.finalCta} onChange={(e) => set({ finalCta: e.target.value })} placeholder="Start free. Upgrade when you need the full list." /></Field>
            <Field label="How to buy (pricing page)"><Input value={s.howToBuy} onChange={(e) => set({ howToBuy: e.target.value })} placeholder="Click Request and our team will contact you…" /></Field>
            <p className="text-xs text-muted-foreground">Testimonials: none until real ones are collected (plan rule).</p>
          </Card>
        </>
      )}
      {section === "faqs" && (
        <Card className="gap-4 p-5">
          <Rows items={s.faqs} onChange={(faqs) => set({ faqs })} blank={{ id: "", q: "", a: "", page: "landing" } as Faq} render={(it, u) => (
            <>
              <div className="grid grid-cols-[1fr_180px] gap-2"><Input value={it.q} onChange={(e) => u({ q: e.target.value })} placeholder="Question" aria-label="Question" /><select value={it.page} onChange={(e) => u({ page: e.target.value as Faq["page"] })} className={sel} aria-label="Page">{Object.entries(FAQ_PAGES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
              <Textarea value={it.a} onChange={(e) => u({ a: e.target.value })} placeholder="Answer" aria-label="Answer" />
            </>
          )} />
        </Card>
      )}
      {section === "pages" && (
        <>
          {(Object.keys(PAGES) as (keyof typeof PAGES)[]).map((k) => (
            <Card key={k} className="gap-3 p-5">
              <Field label={PAGES[k]}><Textarea value={s.pages[k]} onChange={(e) => set({ pages: { ...s.pages, [k]: e.target.value } })} className="min-h-28" placeholder="Blank lines start a new paragraph" /></Field>
            </Card>
          ))}
          <Card className="gap-4 p-5">
            <h2 className="font-semibold">Empty-state texts</h2>
            <Field label="Applications: nothing open"><Input value={s.emptyTexts.applications} onChange={(e) => set({ emptyTexts: { ...s.emptyTexts, applications: e.target.value } })} /></Field>
            <Field label="Announcements: none yet"><Input value={s.emptyTexts.announcements} onChange={(e) => set({ emptyTexts: { ...s.emptyTexts, announcements: e.target.value } })} /></Field>
            <Field label="Rank predictor not ready"><Input value={s.emptyTexts.rankPredictorSoon} onChange={(e) => set({ emptyTexts: { ...s.emptyTexts, rankPredictorSoon: e.target.value } })} /></Field>
          </Card>
        </>
      )}
      <EditorFooter>
        <Button variant="outline" onClick={() => setS(initial)}>Reset</Button>
        <Button disabled={pending} onClick={() => run(() => saveSiteAction({ ...s, faqs: s.faqs.map((f, i) => ({ ...f, id: f.id || `faq-n${i}-${f.q.length}` })) }, section))}>{pending ? "Saving…" : "Save"}</Button>
      </EditorFooter>
    </div>
  );
}
