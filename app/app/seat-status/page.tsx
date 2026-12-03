import type { Metadata } from "next";

import { LockedTeaser } from "@/components/shared/locked";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard, StatGrid } from "@/components/shared/stat-card";

export const metadata: Metadata = { title: "Seat status" };

/**
 * S4. Shows the Free-plan (locked) view until M7 adds the getAccess() check and real totals.
 * Totals are [PLACEHOLDER]s: no real numbers until an admin imports a seat matrix.
 */
export default function SeatStatusPage() {
  return (
    <>
      <PageHeader title="Seat status" description="Seats and closing ranks for every college, by round, quota and category." />
      <LockedTeaser
        feature="Seat status"
        includedIn={["predictor", "companion"]}
        benefits={[
          "Seats and colleges for every state",
          "Closing ranks by round, quota and category for 3 years",
          "Shortlist straight from the cutoff table",
        ]}
      >
        <StatGrid>
          <StatCard label="Colleges" value="[TOTAL]" />
          <StatCard label="Total seats" value="[SEATS]" />
          <StatCard label="Govt seats" value="[GOVT]" />
          <StatCard label="Private seats" value="[PVT]" />
        </StatGrid>
      </LockedTeaser>
    </>
  );
}
