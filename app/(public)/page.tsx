import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LandingPage() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-20 sm:px-6">
      <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand">NEET UG counselling 2027</span>
      <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
        Know your rank, your colleges and every deadline.
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground">
        Predict your rank, see which MBBS and BDS colleges you can get across MCC and state counselling, and get alerts
        before every round. Landing spec: P1 in design/01-public-pages.md.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/rank-predictor" className={cn(buttonVariants({ size: "lg" }))}>Predict my rank</Link>
        <Link href="/college-predictor" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>Find my colleges</Link>
      </div>
    </section>
  );
}
