"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteMyAccount, saveProfileSection } from "@/lib/actions/student";
import type { Profile } from "@/lib/data/types";

type Opt = { code: string; name: string };
type Props = { name: string; email: string; method: "google" | "email"; phone: string | null; profile: Profile; states: Opt[]; counsellings: Opt[] };
const CATS: Opt[] = [{ code: "GN", name: "General" }, { code: "EWS", name: "EWS" }, { code: "OBC-NCL", name: "OBC-NCL" }, { code: "SC", name: "SC" }, { code: "ST", name: "ST" }];

/** S13: each section saves on its own; leaving with unsaved edits asks first. */
function Section({ id, title, children, dirty, onSave, note }: { id: string; title: string; children: React.ReactNode; dirty: boolean; onSave: () => Promise<void>; note?: React.ReactNode }) {
  const [pending, start] = useTransition();
  return (
    <Card id={id} className="scroll-mt-24 gap-4 p-5">
      <h2 className="font-semibold">{title}</h2>
      {note}
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
      <Button className="self-start" disabled={!dirty || pending} onClick={() => start(onSave)}>{pending ? "Saving…" : "Save"}</Button>
    </Card>
  );
}

const F = ({ label, children, htmlFor }: { label: string; children: React.ReactNode; htmlFor?: string }) => (
  <div className="flex flex-col gap-2"><Label htmlFor={htmlFor}>{label}</Label>{children}</div>
);

export function ProfileForms(p: Props) {
  const init = {
    personal: { name: p.name, phone: p.phone ?? "" },
    neet: { neetYear: p.profile.neetYear, score: p.profile.score, rank: p.profile.rank, course: p.profile.course },
    eligibility: { category: p.profile.category, pwd: p.profile.pwd, domicile: p.profile.domicile, gender: p.profile.gender },
    preferences: { preferredCounsellings: p.profile.preferredCounsellings, alerts: p.profile.alerts, alertTypes: p.profile.alertTypes },
  };
  const [saved, setSaved] = useState(init);
  const [v, setV] = useState(init);
  const dirty = (k: keyof typeof init) => JSON.stringify(v[k]) !== JSON.stringify(saved[k]);
  const anyDirty = (Object.keys(init) as (keyof typeof init)[]).some(dirty);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (anyDirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);
  const save = (k: keyof typeof init) => async () => {
    const data = k === "neet" ? { ...v.neet, rankKind: v.neet.rank && v.neet.rank !== saved.neet.rank ? "official" : p.profile.rankKind } : v[k];
    const r = await saveProfileSection(k, data as Record<string, unknown>);
    if (r.ok) { setSaved({ ...saved, [k]: v[k] }); toast.success(r.message); } else toast.error(r.error);
  };
  const set = <K extends keyof typeof init>(k: K, patch: Partial<(typeof init)[K]>) => setV({ ...v, [k]: { ...v[k], ...patch } });
  const num = (s: string) => (s === "" ? null : Number(s.replace(/\D/g, "")));

  return (
    <div className="flex flex-col gap-5">
      <Section id="personal" title="Personal" dirty={dirty("personal")} onSave={save("personal")}>
        <F label="Full name" htmlFor="name"><Input id="name" value={v.personal.name} onChange={(e) => set("personal", { name: e.target.value })} placeholder="e.g. Aarav Sharma" /></F>
        <F label={`Email (signed in with ${p.method === "google" ? "Google" : "email"})`} htmlFor="email"><Input id="email" value={p.email} readOnly disabled /></F>
        <F label="Phone (optional, for support only)" htmlFor="phone"><Input id="phone" value={v.personal.phone} onChange={(e) => set("personal", { phone: e.target.value })} placeholder="e.g. 98765 43210" /></F>
      </Section>

      <Section id="neet" title="NEET details" dirty={dirty("neet")} onSave={save("neet")}>
        <F label="NEET year" htmlFor="year"><Input id="year" inputMode="numeric" value={v.neet.neetYear} onChange={(e) => set("neet", { neetYear: Number(e.target.value.replace(/\D/g, "")) })} placeholder="2027" /></F>
        <F label="Score (0–720)" htmlFor="score"><Input id="score" inputMode="numeric" value={v.neet.score ?? ""} onChange={(e) => set("neet", { score: num(e.target.value) })} placeholder="e.g. 612" /></F>
        <F label={`All India Rank${p.profile.rankKind ? ` (${p.profile.rankKind})` : ""}`} htmlFor="rank"><Input id="rank" inputMode="numeric" value={v.neet.rank ?? ""} onChange={(e) => set("neet", { rank: num(e.target.value) })} placeholder="e.g. 14250" /></F>
        <F label="Course interest" htmlFor="course">
          <select id="course" value={v.neet.course} onChange={(e) => set("neet", { course: e.target.value as Profile["course"] })} className={selectClass}><option value="MBBS">MBBS</option><option value="BDS">BDS</option><option value="both">Both</option></select>
        </F>
      </Section>

      <Section id="eligibility" title="Eligibility" dirty={dirty("eligibility")} onSave={save("eligibility")} note={<p className="rounded-xl bg-warn-soft px-3 py-2 text-sm text-warn-fg">Changing these re-runs your predictions on your next visit.</p>}>
        <F label="Category" htmlFor="cat"><select id="cat" value={v.eligibility.category} onChange={(e) => set("eligibility", { category: e.target.value })} className={selectClass}>{CATS.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></F>
        <F label="PwD" htmlFor="pwd"><select id="pwd" value={v.eligibility.pwd ? "1" : "0"} onChange={(e) => set("eligibility", { pwd: e.target.value === "1" })} className={selectClass}><option value="0">No</option><option value="1">Yes</option></select></F>
        <F label="Domicile state" htmlFor="dom"><select id="dom" value={v.eligibility.domicile ?? ""} onChange={(e) => set("eligibility", { domicile: e.target.value || null })} className={selectClass}><option value="">Select</option>{p.states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select></F>
        <F label="Gender" htmlFor="gender"><select id="gender" value={v.eligibility.gender ?? ""} onChange={(e) => set("eligibility", { gender: (e.target.value || null) as Profile["gender"] })} className={selectClass}><option value="">Prefer not to say</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></F>
      </Section>

      <Section id="preferences" title="Preferences" dirty={dirty("preferences")} onSave={save("preferences")}>
        <fieldset className="flex flex-col gap-2 sm:col-span-2">
          <legend className="mb-2 text-sm font-medium">Counsellings I follow</legend>
          <div className="flex flex-wrap gap-2">
            {p.counsellings.map((c) => {
              const on = v.preferences.preferredCounsellings.includes(c.code);
              return (
                <label key={c.code} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${on ? "border-brand bg-brand-soft text-brand" : "border-border"}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => set("preferences", { preferredCounsellings: on ? v.preferences.preferredCounsellings.filter((x) => x !== c.code) : [...v.preferences.preferredCounsellings, c.code] })} />
                  {c.name}
                </label>
              );
            })}
          </div>
        </fieldset>
        <F label="Email alerts" htmlFor="alerts"><select id="alerts" value={v.preferences.alerts} onChange={(e) => set("preferences", { alerts: e.target.value as Profile["alerts"] })} className={selectClass}><option value="instant">Instant</option><option value="digest">Daily digest</option><option value="off">Off</option></select></F>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Email me about</legend>
          {(Object.keys(v.preferences.alertTypes) as (keyof Profile["alertTypes"])[]).map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" checked={v.preferences.alertTypes[k]} disabled={v.preferences.alerts === "off"} onChange={(e) => set("preferences", { alertTypes: { ...v.preferences.alertTypes, [k]: e.target.checked } })} className="size-4 accent-[var(--color-brand)]" /> {k}</label>
          ))}
        </fieldset>
      </Section>

      <Card id="security" className="gap-3 p-5">
        <h2 className="font-semibold">Security</h2>
        <div className="flex flex-wrap gap-2">
          {p.method === "email" && <Button variant="outline" onClick={() => toast.success("Password reset link sent (demo)")}>Change password</Button>}
          {p.method === "email" && <Button variant="outline" onClick={() => toast.success("Google connected (demo)")}>Connect Google</Button>}
          <Button variant="outline" onClick={() => toast.success("Signed out on all other devices (demo)")}>Log out of all devices</Button>
        </div>
      </Card>
      <DangerZone />
    </div>
  );
}

function DangerZone() {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  return (
    <Card id="danger" className="gap-3 border-danger/40 p-5">
      <h2 className="font-semibold text-danger">Delete my account</h2>
      <p className="text-sm text-muted-foreground">Your personal data is removed within 30 days. Type DELETE to confirm.</p>
      <div className="flex flex-wrap gap-2">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="DELETE" className="max-w-40" aria-label="Type DELETE to confirm" />
        <Button variant="destructive" disabled={text !== "DELETE" || pending} onClick={() => start(async () => { const r = await deleteMyAccount(text); if (r && !r.ok) toast.error(r.error); })}>Delete account</Button>
      </div>
    </Card>
  );
}
