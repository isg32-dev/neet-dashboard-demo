import "server-only";

import { getAccess } from "@/lib/access";
import { getProfile } from "@/lib/data/student";
import { requireStaff, requireUser } from "./user";

/** Student page entry: session check, plan access and profile in one call. Render inside <Suspense>. */
export async function studentContext(next: string) {
  const user = await requireUser(next);
  const [access, profile] = await Promise.all([getAccess(user.id), getProfile(user.id)]);
  return { user, access, profile };
}

/** Admin page entry. `level` "super_admin" for S-only pages; `canEdit` tells A-view/S-edit pages apart. */
export async function staffContext(level: "admin" | "super_admin" = "admin") {
  const user = await requireStaff(level);
  return { user, isSuper: user.role === "super_admin" };
}
