import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Placeholder } from "@/components/shell/placeholder";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/user";

export const metadata: Metadata = { title: "Home" };

async function Greeting() {
  const user = await getCurrentUser();
  const first = user?.name?.split(" ")[0];
  return <h1 className="text-2xl font-semibold tracking-tight">{first ? `Hi ${first}` : "Welcome"}</h1>;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<Skeleton className="h-8 w-40" />}>
        <Greeting />
      </Suspense>
      <Placeholder title="Home" spec="S1">
        <p className="text-sm text-muted-foreground">
          Predicted rank, chance buckets, counselling schedule, closing applications and announcements go here.{" "}
          <Link href="/app/predictors/college" className="font-medium text-brand">Try the college predictor</Link>.
        </p>
      </Placeholder>
    </>
  );
}
