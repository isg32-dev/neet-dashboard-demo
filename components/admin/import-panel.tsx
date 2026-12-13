"use client";

import { Download, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { selectClass } from "@/components/predictor/rank-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildTemplateAction, uploadImportAction } from "@/lib/actions/admin";
import type { ImportKind } from "@/lib/data/types";

type C = { code: string; name: string; rounds: { code: string; name: string }[] };

/** A7/A8/A9 import: scope (applies to the whole file) → template → upload → preview page (A10). */
export function ImportPanel({ kind, counsellings, years }: { kind: ImportKind; counsellings: C[]; years: number[] }) {
  const router = useRouter();
  const [counselling, setCounselling] = useState(counsellings[0]?.code ?? "");
  const c = counsellings.find((x) => x.code === counselling);
  const [round, setRound] = useState(c?.rounds[0]?.code ?? "");
  const [year, setYear] = useState(String(years[years.length - 1]! + 1));
  const [course, setCourse] = useState("MBBS");
  const [source, setSource] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const scope = kind === "marks_rank" ? `Marks vs rank ${year}` : `${c?.name} · ${year}${kind === "cutoff" ? ` · ${round}` : ""} · ${course}`;

  return (
    <Card className="gap-4 p-5">
      <h2 className="font-semibold">Import from Excel</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kind !== "marks_rank" && (
          <div className="flex flex-col gap-2 lg:col-span-2">
            <Label htmlFor="ip-c">Counselling</Label>
            <select id="ip-c" value={counselling} onChange={(e) => { setCounselling(e.target.value); setRound(counsellings.find((x) => x.code === e.target.value)?.rounds[0]?.code ?? ""); }} className={selectClass}>
              {counsellings.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
            </select>
          </div>
        )}
        <div className="flex flex-col gap-2"><Label htmlFor="ip-y">Year</Label><Input id="ip-y" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} placeholder="2027" /></div>
        {kind === "cutoff" && (
          <div className="flex flex-col gap-2"><Label htmlFor="ip-r">Round</Label><select id="ip-r" value={round} onChange={(e) => setRound(e.target.value)} className={selectClass}>{c?.rounds.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select></div>
        )}
        {kind !== "marks_rank" && (
          <div className="flex flex-col gap-2"><Label htmlFor="ip-co">Course</Label><select id="ip-co" value={course} onChange={(e) => setCourse(e.target.value)} className={selectClass}><option>MBBS</option><option>BDS</option></select></div>
        )}
        <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-5"><Label htmlFor="ip-s">Source note</Label><Input id="ip-s" value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. MCC R2 2026 result PDF, downloaded 14 Aug" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          onClick={() =>
            start(async () => {
              const b64 = await buildTemplateAction(kind, scope);
              const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
              const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
              const a = Object.assign(document.createElement("a"), { href: url, download: `template-${kind}.xlsx` });
              document.body.append(a);
              a.click();
              a.remove();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            })
          }
        >
          <Download /> Download template
        </Button>
        <input ref={file} type="file" accept=".xlsx" className="max-w-64 text-sm file:mr-2 file:rounded-lg file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-sm" aria-label="Excel file" />
        <Button
          disabled={pending}
          onClick={() => {
            const f = file.current?.files?.[0];
            if (!f) return toast.error("Choose an .xlsx file first.");
            const fd = new FormData();
            Object.entries({ kind, counselling, year, round, course, source }).forEach(([k, v]) => fd.set(k, v));
            fd.set("file", f);
            start(async () => {
              const r = await uploadImportAction(fd);
              if (!r.ok) return void toast.error(r.error);
              toast.success("Uploaded. Check the preview before publishing.");
              router.push(`/admin/data/imports/${r.id}`);
            });
          }}
        >
          <Upload /> {pending ? "Working…" : "Upload & preview"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Scope: {scope}. Nothing changes until you publish from the preview.</p>
    </Card>
  );
}
