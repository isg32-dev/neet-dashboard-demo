import type { Metadata } from "next";
import { Suspense } from "react";

import { History } from "@/components/admin/history";
import { ImportPanel } from "@/components/admin/import-panel";
import { PointsTable, UseInPredictorToggle } from "@/components/admin/marks-rank-controls";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Card } from "@/components/ui/card";
import { staffContext } from "@/lib/auth/context";
import { getMarksRank } from "@/lib/data/predictor";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Marks vs rank" };

const STROKES = ["stroke-brand", "stroke-info", "stroke-success", "stroke-warn"];
const FILLS = ["bg-brand", "bg-info", "bg-success", "bg-warn"];

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MarksRank />
    </Suspense>
  );
}

/** Score (x, 720 → 140) against log rank (y); one line per year. */
function Chart({ years }: { years: { year: number; points: { score: number; rank: number }[] }[] }) {
  const W = 640, H = 260, P = 36;
  const x = (s: number) => P + ((720 - s) / (720 - 140)) * (W - 2 * P);
  const maxR = Math.log10(Math.max(...years.flatMap((y) => y.points.map((p) => p.rank)), 10));
  const y = (r: number) => P / 2 + (Math.log10(Math.max(1, r)) / maxR) * (H - P);
  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Score against All India rank, per year">
        {[720, 600, 500, 400, 300, 200].map((s) => (
          <g key={s}>
            <line x1={x(s)} x2={x(s)} y1={P / 2} y2={H - P / 2} className="stroke-border" strokeDasharray="3 3" />
            <text x={x(s)} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[10px]">{s}</text>
          </g>
        ))}
        {[10, 1000, 100000].map((r) => <text key={r} x={4} y={y(r) + 3} className="fill-muted-foreground text-[10px]">{formatNumber(r)}</text>)}
        {years.map((yr, i) => (
          <polyline key={yr.year} fill="none" strokeWidth={2} className={STROKES[i % STROKES.length]} points={yr.points.map((p) => `${x(p.score)},${y(p.rank)}`).join(" ")} />
        ))}
      </svg>
      <figcaption className="flex gap-4 text-xs text-muted-foreground">
        {years.map((yr, i) => <span key={yr.year} className="flex items-center gap-1.5"><span className={cn("h-0.5 w-4 rounded", FILLS[i % FILLS.length])} /> {yr.year}</span>)}
        <span className="ml-auto">x: score · y: All India rank (log scale)</span>
      </figcaption>
    </figure>
  );
}

async function MarksRank() {
  await staffContext();
  const years = (await getMarksRank()).sort((a, b) => b.year - a.year);
  return (
    <>
      <PageHeader title="Marks vs rank" description="Score → All India rank tables per year. They drive the rank predictor." />
      <Card className="gap-3 p-5"><Chart years={years.slice().reverse()} /></Card>
      <div className="grid gap-5 xl:grid-cols-3">
        {years.map((y) => (
          <Card key={y.year} className="gap-3 p-5">
            <div className="flex items-baseline justify-between"><h2 className="text-lg font-semibold">{y.year}</h2><span className="text-sm text-muted-foreground">{formatNumber(y.totalCandidates)} candidates</span></div>
            <UseInPredictorToggle year={y.year} on={y.useInPredictor} />
            {y.qualifying.length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-xs">{y.qualifying.map((q) => <span key={q.category} className="rounded-full bg-surface-2 px-2 py-0.5">{q.category}: {q.score} ({q.percentile}th pct)</span>)}</div>
            )}
            <PointsTable year={y.year} points={y.points} />
          </Card>
        ))}
      </div>
      <ImportPanel kind="marks_rank" years={years.map((y) => y.year).sort()} counsellings={[]} />
      <History entity="MarksRank" />
    </>
  );
}
