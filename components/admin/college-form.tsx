"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveCollegeAction } from "@/lib/actions/admin";
import { COLLEGE_TYPE_LABEL, type College, type CollegeType, type Course } from "@/lib/data/types";
import { useRun } from "./use-run";

const F = ({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) => (
  <div className={`flex flex-col gap-2 ${className ?? ""}`}><Label>{label}</Label>{children}</div>
);

/** College edit (A5). Codes are per counselling and must be unique (checked on save). */
export function CollegeForm({ college, counsellings, states }: { college: College; counsellings: { code: string; short: string }[]; states: { code: string; name: string }[] }) {
  const router = useRouter();
  const [c, setC] = useState(college);
  const [pending, run] = useRun();
  const set = (p: Partial<College>) => setC({ ...c, ...p });
  const num = (s: string) => Number(s.replace(/\D/g, "")) || 0;
  return (
    <div className="flex flex-col gap-5">
      <Card className="gap-4 p-5">
        <h2 className="font-semibold">Identity</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Name"><Input value={c.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Northfield Government Medical College" /></F>
          <F label="Short name / alias"><Input value={c.shortName ?? ""} onChange={(e) => set({ shortName: e.target.value || null })} placeholder="e.g. NGMC" /></F>
          <F label="Slug (URL)"><Input value={c.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="Leave blank to generate" /></F>
        </div>
        <Label>College codes (used to match imports)</Label>
        <div className="grid gap-3 sm:grid-cols-3">
          {counsellings.map((x) => (
            <div key={x.code} className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-sm text-muted-foreground">{x.short}</span>
              <Input value={c.codes[x.code] ?? ""} onChange={(e) => set({ codes: { ...c.codes, [x.code]: e.target.value.toUpperCase() } })} placeholder="e.g. MOCK001" />
            </div>
          ))}
        </div>
      </Card>
      <Card className="gap-4 p-5">
        <h2 className="font-semibold">Location & classification</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="State"><select value={c.stateCode} onChange={(e) => set({ stateCode: e.target.value })} className={selectClass}>{states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select></F>
          <F label="City"><Input value={c.city} onChange={(e) => set({ city: e.target.value })} placeholder="e.g. Lucknow" /></F>
          <F label="Type"><select value={c.type} onChange={(e) => set({ type: e.target.value as CollegeType })} className={selectClass}>{Object.entries(COLLEGE_TYPE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></F>
          <F label="Address" className="sm:col-span-3"><Input value={c.address} onChange={(e) => set({ address: e.target.value })} placeholder="Street, area, PIN" /></F>
          <F label="Established"><Input inputMode="numeric" value={c.established || ""} onChange={(e) => set({ established: num(e.target.value) })} placeholder="e.g. 1972" /></F>
          <F label="Affiliated university"><Input value={c.university} onChange={(e) => set({ university: e.target.value })} placeholder="e.g. State Health University" /></F>
          <F label="NIRF rank (optional)"><Input inputMode="numeric" value={c.nirf ?? ""} onChange={(e) => set({ nirf: num(e.target.value) || null })} placeholder="e.g. 42" /></F>
          {(["MBBS", "BDS"] as Course[]).map((k) => (
            <F key={k} label={`${k} seats`}>
              <span className="flex items-center gap-2">
                <input type="checkbox" checked={c.courses.includes(k)} onChange={(e) => set({ courses: e.target.checked ? [...c.courses, k] : c.courses.filter((x) => x !== k) })} className="size-4 accent-[var(--color-brand)]" aria-label={`Offers ${k}`} />
                <Input inputMode="numeric" disabled={!c.courses.includes(k)} value={c.seats[k] || ""} onChange={(e) => set({ seats: { ...c.seats, [k]: num(e.target.value) } })} placeholder="e.g. 150" />
              </span>
            </F>
          ))}
        </div>
      </Card>
      <Card className="gap-4 p-5">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Fees ({c.feesYear})</h2><Input className="w-24" inputMode="numeric" value={c.feesYear} onChange={(e) => set({ feesYear: num(e.target.value) })} aria-label="Fees year" placeholder="2026" /></div>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr>{["Quota", "Tuition / yr", "Hostel / yr", "Other / yr", ""].map((h) => <th key={h} className="pb-2 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {c.fees.map((f, i) => (
              <tr key={i}>
                {(["quota", "tuition", "hostel", "other"] as const).map((k) => (
                  <td key={k} className="py-1 pr-2">
                    <Input value={f[k] || (k === "quota" ? "" : "")} inputMode={k === "quota" ? "text" : "numeric"} onChange={(e) => set({ fees: c.fees.map((x, j) => (j === i ? { ...x, [k]: k === "quota" ? e.target.value : num(e.target.value) } : x)) })} placeholder={k === "quota" ? "e.g. Govt" : "e.g. 50000"} />
                  </td>
                ))}
                <td><Button size="sm" variant="ghost" aria-label="Remove fee row" onClick={() => set({ fees: c.fees.filter((_, j) => j !== i) })}><Trash2 /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Button size="sm" variant="outline" className="self-start" onClick={() => set({ fees: [...c.fees, { quota: "", tuition: 0, hostel: 0, other: 0 }] })}><Plus /> Add quota</Button>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Bond amount (₹)"><Input inputMode="numeric" value={c.bond?.amount ?? ""} onChange={(e) => set({ bond: num(e.target.value) ? { amount: num(e.target.value), years: c.bond?.years ?? 1 } : null })} placeholder="e.g. 1000000" /></F>
          <F label="Bond years"><Input inputMode="numeric" disabled={!c.bond} value={c.bond?.years ?? ""} onChange={(e) => c.bond && set({ bond: { ...c.bond, years: num(e.target.value) } })} placeholder="e.g. 2" /></F>
          <F label="Stipend (₹/month)"><Input inputMode="numeric" value={c.stipend ?? ""} onChange={(e) => set({ stipend: num(e.target.value) || null })} placeholder="e.g. 25000" /></F>
        </div>
      </Card>
      <Card className="gap-4 p-5">
        <h2 className="font-semibold">Facts & about</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <F label="Hospital beds"><Input inputMode="numeric" value={c.beds ?? ""} onChange={(e) => set({ beds: num(e.target.value) || null })} placeholder="e.g. 1200" /></F>
          <F label="Website"><Input value={c.website} onChange={(e) => set({ website: e.target.value })} placeholder="https://" /></F>
          <F label="Phone"><Input value={c.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="e.g. 0522 1234567" /></F>
          <F label="Email"><Input value={c.email} onChange={(e) => set({ email: e.target.value })} placeholder="office@college.example" /></F>
          <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={c.hostel} onChange={(e) => set({ hostel: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /> Hostel available</label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={c.published} onChange={(e) => set({ published: e.target.checked })} className="size-4 accent-[var(--color-brand)]" /> Published</label>
        </div>
        <F label="About"><Textarea value={c.about} onChange={(e) => set({ about: e.target.value })} className="min-h-28" placeholder="A short description students see on the college page" /></F>
      </Card>
      <div className="sticky bottom-3 flex justify-end gap-2 rounded-2xl border border-border bg-surface/95 p-3 shadow-pop backdrop-blur">
        <Button variant="outline" onClick={() => router.push("/admin/colleges")}>Cancel</Button>
        <Button disabled={pending} onClick={() => run(() => saveCollegeAction(c), (r) => r.id && college.id !== r.id && router.push(`/admin/colleges/${r.id}`))}>{pending ? "Saving…" : "Save college"}</Button>
      </div>
    </div>
  );
}
