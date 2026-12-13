import Link from "next/link";

import { Brand } from "@/components/shell/brand";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6 text-center">
      <Brand />
      <p className="text-5xl font-bold tracking-tight text-brand">404</p>
      <h1 className="text-xl font-semibold">We couldn’t find that page</h1>
      <p className="max-w-sm text-sm text-muted-foreground">The link may be old, or the item was removed.</p>
      <div className="flex gap-2">
        <Link href="/app" className={buttonVariants()}>Go to dashboard</Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Home page</Link>
      </div>
    </main>
  );
}
