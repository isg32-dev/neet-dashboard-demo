import type { Metadata } from "next";
import { Suspense } from "react";

import { FaqList } from "@/components/public/faq-list";
import { RankForm } from "@/components/predictor/rank-form";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { getCurrentUser } from "@/lib/auth/user";
import { getSite } from "@/lib/data/admin";
import { getMarksRank, runRankPrediction } from "@/lib/data/predictor";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "NEET rank predictor", description: "Enter your NEET score to see your expected All India Rank range, based on the last 3 years of official data." };

export default function Page(props: PageProps<"/rank-predictor">) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">NEET rank predictor</h1>
        <p className="text-muted-foreground">Based on the official marks-vs-rank data from the last 3 years. Free, no login needed.</p>
      </header>
      <Suspense fallback={<PageSkeleton />}>
        <Body searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Body({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.score) ? sp.score[0] : sp.score;
  const score = raw != null && /^\d{1,3}$/.test(raw) && Number(raw) <= 720 ? Number(raw) : undefined;
  const [user, site, tables] = await Promise.all([getCurrentUser(), getSite(), getMarksRank()]);
  const usable = tables.filter((t) => t.useInPredictor);
  const initialResult = score != null ? await runRankPrediction(score, null, false) : null;
  const latest = tables.sort((a, b) => b.year - a.year)[0];
  return (
    <>
      <RankForm initial={{ score }} initialResult={initialResult} signedIn={!!user} disabledText={usable.length === 0 ? site.emptyTexts.rankPredictorSoon : undefined} />
      {latest && (
        <details className="group rounded-2xl border border-border bg-surface shadow-card">
          <summary className="cursor-pointer list-none px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">Marks vs rank, {latest.year} <span className="text-sm font-normal text-muted-foreground">· {formatNumber(latest.totalCandidates)} candidates · show table</span></summary>
          <div className="max-h-96 overflow-y-auto border-t border-border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-surface-2 text-left text-xs text-muted-foreground"><tr><th className="px-5 py-2 font-medium">Score</th><th className="px-5 py-2 font-medium">All India rank</th></tr></thead>
              <tbody>{latest.points.map((p) => <tr key={p.score} className="border-t border-border"><td className="px-5 py-1.5 tabular-nums">{p.score}</td><td className="px-5 py-1.5 tabular-nums">{formatNumber(p.rank)}</td></tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
      <FaqList faqs={site.faqs.filter((f) => f.page === "rank")} />
    </>
  );
}
