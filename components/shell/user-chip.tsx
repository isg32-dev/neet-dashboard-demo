import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { getAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/user";

const initials = (s: string) =>
  s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

/** Reads the session: always render inside <Suspense>. */
export async function UserChip({ showPlan = true }: { showPlan?: boolean }) {
  const user = await getCurrentUser();
  if (!user) return <Link href="/login" className="text-sm font-medium text-brand">Sign in</Link>;
  const access = showPlan ? await getAccess(user.id) : null;
  return (
    <div className="flex items-center gap-3">
      {access && (
        <Link href="/app/plan" className="rounded-full border border-border px-3 py-1 text-xs font-medium text-fg hover:bg-surface-2">
          {access.plan.name}
        </Link>
      )}
      <span className="grid size-9 place-items-center rounded-full bg-brand text-sm font-semibold text-brand-fg" title={user.email}>
        {initials(user.name ?? user.email)}
      </span>
      <SignOutButton />
    </div>
  );
}
