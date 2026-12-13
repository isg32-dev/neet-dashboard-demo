import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { ProfileForms } from "@/components/student/profile-forms";
import { studentContext } from "@/lib/auth/context";
import { getCounsellings, getStates } from "@/lib/data/catalog";
import { getUser } from "@/lib/data/student";

export const metadata: Metadata = { title: "Profile & settings" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const { user, profile } = await studentContext("/app/profile");
  const [u, states, counsellings] = await Promise.all([getUser(user.id), getStates(), getCounsellings()]);
  if (!u || !profile) return null;
  return (
    <>
      <PageHeader title="Profile & settings" />
      <ProfileForms name={u.name} email={u.email} method={u.method} phone={u.phone} profile={profile} states={states} counsellings={counsellings.map((c) => ({ code: c.code, name: c.name }))} />
    </>
  );
}
