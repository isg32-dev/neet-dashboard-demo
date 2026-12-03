import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ChanceBadge } from "@/components/shared/chance-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { LockCard, LockedMoreRow, LockedTeaser } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard, StatGrid } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { DemoTable } from "./demo-table";

export const metadata: Metadata = { title: "UI kit (dev)", robots: { index: false } };

/** M2 gallery: every shared piece in one place, for checking against the canvas. Dev only. */
export default function UiGallery() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-10 p-6">
      <PageHeader
        title="Shared UI pieces"
        description="design/04 §1–3. Toggle dark mode with localStorage neet.theme or the OS setting."
        crumb={{ label: "Dev", href: "/dev/ui" }}
        actions={<Button>Primary action</Button>}
      />

      <Section title="Chance badge (hover or tap)">
        <div className="flex flex-wrap gap-3">
          <ChanceBadge chance="good" reason="Closed at 5,000 in R2" />
          <ChanceBadge chance="may" reason="Within the stray round closing rank 1,05,000" />
          <ChanceBadge chance="tough" reason="Closed at 3,000 in R3" />
          <ChanceBadge chance="good" />
        </div>
      </Section>

      <Section title="Stat cards">
        <StatGrid>
          <StatCard label="Colleges" value="[TOTAL]" />
          <StatCard label="Total seats" value={105000} hint="Indian grouping" />
          <StatCard label="Errors" value={3} tone="danger" />
          <StatCard label="Not set" value={null} />
        </StatGrid>
      </Section>

      <Section title="Empty states">
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState title="No announcements yet" description="New updates will show here." action={{ label: "Browse colleges", href: "#" }} />
          <EmptyState variant="soon" title="Coming soon" description="Cutoffs for this counselling haven't been published yet." />
        </div>
      </Section>

      <Section title="Locked: card and partly-locked row">
        <LockCard
          feature="Seat status"
          includedIn={["predictor", "companion"]}
          benefits={["Seats and colleges for every state", "Closing ranks by round, quota and category for 3 years", "Shortlist straight from the cutoff table"]}
        />
        <LockedMoreRow count={89} noun="colleges" />
      </Section>

      <Section title="Locked teaser (whole page locked, as on S4)">
        <LockedTeaser
          feature="Seat status"
          includedIn={["predictor", "companion"]}
          benefits={["Seats and colleges for every state", "Closing ranks by round, quota and category for 3 years", "Shortlist straight from the cutoff table"]}
        >
          <StatGrid>
            <StatCard label="Colleges" value="[TOTAL]" />
            <StatCard label="Total seats" value="[SEATS]" />
          </StatGrid>
        </LockedTeaser>
        <p className="text-sm text-muted-foreground">Content after the teaser should start below the card, never under it.</p>
      </Section>

      <Section title="Data table (sort, columns, select, export, row menu)">
        <DemoTable />
        <DemoTable empty />
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}
