import type { Metadata } from "next";

import { VerifyEmailForm } from "@/components/auth/simple-auth-forms";

export const metadata: Metadata = { title: "Verify email" };

export default function Page() {
  return <VerifyEmailForm />;
}
