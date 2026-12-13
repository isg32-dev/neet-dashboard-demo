import { Suspense } from "react";

import { PERSONAS } from "@/lib/mock/seed-people";
import { isMock } from "@/lib/mode";
import { AuthForm } from "./auth-form";
import { MockLogin } from "./mock-login";

/** Real Neon Auth form, or the persona/email mock login when APP_MODE=mock. */
export function AuthEntry({ mode }: { mode: "login" | "signup" }) {
  return (
    <Suspense>
      {isMock ? <MockLogin mode={mode} personas={PERSONAS.map((p) => ({ ...p }))} /> : <AuthForm mode={mode} />}
    </Suspense>
  );
}
