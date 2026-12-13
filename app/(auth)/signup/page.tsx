import type { Metadata } from "next";

import { AuthEntry } from "@/components/auth/auth-entry";

export const metadata: Metadata = { title: "Sign up" };

export default function Page() {
  return <AuthEntry mode="signup" />;
}
