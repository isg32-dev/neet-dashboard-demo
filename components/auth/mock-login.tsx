"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mockEmailAuth, mockGoogle, signInAsPersona } from "@/lib/actions/session";

type Persona = { id: string; label: string; hint: string };

/** MOCK — see MOCKDATA.md. Persona picker + an email form that accepts any address. */
export function MockLogin({ mode, personas }: { mode: "login" | "signup"; personas: Persona[] }) {
  const params = useSearchParams();
  const next = params.get("next") ?? landingFor(params);
  const plan = params.get("plan");
  const from = params.get("from");
  const [state, formAction, pending] = useActionState(mockEmailAuth, { error: null });
  const [busy, start] = useTransition();

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="text-sm text-muted-foreground">{mode === "login" ? "Sign in to your dashboard." : "Free. No phone number needed."}</p>
      </div>
      {(plan || from) && mode === "signup" && (
        <p className="rounded-xl bg-brand-soft px-3 py-2 text-center text-sm text-brand">
          {plan ? `You'll continue to the ${plan[0]!.toUpperCase() + plan.slice(1)} plan after sign-up.` : "Your prediction will be saved to your account."}
        </p>
      )}

      {mode === "login" && (
        <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-border-strong p-3">
          <p className="px-1 text-xs font-medium text-muted-foreground">Demo mode: sign in as</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {personas.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={busy}
                onClick={() => start(() => signInAsPersona(p.id, next))}
                className="flex flex-col items-start rounded-xl border border-border bg-surface px-3 py-2 text-left transition hover:border-brand hover:bg-brand-soft/40 disabled:opacity-60"
              >
                <span className="text-sm font-medium">{p.label}</span>
                <span className="text-xs text-muted-foreground">{p.hint}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <Button variant="outline" disabled={busy} onClick={() => start(() => mockGoogle(next))}>
        Continue with Google
      </Button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />OR<span className="h-px flex-1 bg-border" />
      </div>
      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="next" value={next} />
        {mode === "signup" && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" placeholder="e.g. Aarav Sharma" autoComplete="name" />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            {mode === "login" && <span className="text-xs text-muted-foreground">Any 8+ characters (demo)</span>}
          </div>
          <Input id="password" name="password" type="password" required minLength={8} placeholder="At least 8 characters" />
        </div>
        {mode === "signup" && (
          <label className="flex items-start gap-2 text-sm text-muted-foreground">
            <input type="checkbox" required className="mt-1 accent-[var(--color-brand)]" /> I agree to the <Link href="/terms" className="text-brand">Terms</Link> and <Link href="/privacy" className="text-brand">Privacy Policy</Link>
          </label>
        )}
        {state.error && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{state.error}</p>}
        <Button type="submit" disabled={pending}>{pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? (
          <>New here? <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-medium text-brand">Create an account</Link></>
        ) : (
          <>Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-brand">Sign in</Link></>
        )}
      </p>
    </div>
  );
}

/** P1/P3/P4 hand-offs: ?plan= opens My plan with that plan highlighted; ?from=college reruns the inputs. */
function landingFor(p: URLSearchParams): string {
  const plan = p.get("plan");
  if (plan === "predictor" || plan === "companion") return `/app/plan?highlight=${plan}`;
  if (p.get("from") === "college" && p.get("rank")) {
    const q = new URLSearchParams();
    for (const k of ["rank", "counselling", "category", "course", "pwd"]) if (p.get(k)) q.set(k, p.get(k)!);
    return `/app/predictors/college?${q}`;
  }
  if (p.get("from") === "rank") return "/app/predictors/rank";
  return "";
}
