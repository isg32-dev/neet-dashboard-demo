import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/user";

/** P1/P3: logged-in students go to their dashboard. Reads the session → render inside <Suspense>. */
export async function RedirectSignedIn({ to }: { to: string }) {
  const u = await getCurrentUser();
  if (u?.role === "student") redirect(to);
  return null;
}
