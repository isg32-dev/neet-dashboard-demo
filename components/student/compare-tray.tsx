import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/user";
import { getCollegesByIds } from "@/lib/data/catalog";
import { getCompare } from "@/lib/data/student";
import { isMock } from "@/lib/mode";
import { TrayRemove } from "./tray-remove";

/** Sticky compare tray (04 §1): up to 4 chips, × each, Compare now. Kept across pages (server state). */
export async function CompareTray() {
  if (!isMock) return null;
  const user = await getCurrentUser();
  if (!user || !(await getAccess(user.id)).can("shortlist_compare")) return null;
  const ids = await getCompare(user.id);
  if (ids.length === 0) return null;
  const cols = await getCollegesByIds(ids);
  return (
    <div className="sticky bottom-3 z-20 mx-auto flex w-full max-w-4xl flex-wrap items-center gap-2 rounded-2xl border border-border bg-surface/95 p-2.5 shadow-pop backdrop-blur">
      <span className="px-1 text-xs font-medium text-muted-foreground">Compare ({cols.length}/4)</span>
      {cols.map((c) => (
        <span key={c.id} className="flex items-center gap-1 rounded-full bg-surface-2 py-1 pr-1 pl-3 text-xs">
          <span className="max-w-44 truncate">{c.name}</span>
          <TrayRemove id={c.id} />
        </span>
      ))}
      <Link href={`/app/compare?ids=${ids.join(",")}`} className={buttonVariants({ size: "sm", className: "ml-auto" })}>Compare now</Link>
    </div>
  );
}
