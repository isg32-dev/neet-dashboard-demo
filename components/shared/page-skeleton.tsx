import { Skeleton } from "@/components/ui/skeleton";

/** Loading state shaped like a page: header, stat strip, a list (04 §3: skeletons, no spinners). */
export function PageSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
      <div className="flex flex-col gap-2">
        {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-12 rounded-2xl" />)}
      </div>
    </div>
  );
}
