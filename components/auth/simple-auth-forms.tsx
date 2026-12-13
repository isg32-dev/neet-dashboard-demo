"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** P7 forgot password. Always shows the same message (never reveals whether the email exists). */
export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Reset your password</h1>
        <p className="text-sm text-muted-foreground">We’ll email you a link to set a new one.</p>
      </div>
      {sent ? (
        <p className="rounded-xl bg-success-soft px-3 py-2 text-sm text-success">If an account exists, we’ve sent a reset link. (Demo: <Link href="/reset-password?token=demo" className="underline">open the link</Link>.)</p>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required placeholder="you@example.com" />
          </div>
          <Button type="submit">Send reset link</Button>
        </form>
      )}
      <Link href="/login" className="text-center text-sm text-brand">Back to sign in</Link>
    </div>
  );
}

/** P7 reset password (demo: any token works). */
export function ResetPasswordForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (String(f.get("a")).length < 8) return setError("At least 8 characters.");
        if (f.get("a") !== f.get("b")) return setError("Passwords don't match.");
        router.push("/login?reset=1");
      }}
    >
      <h1 className="text-center text-2xl font-semibold tracking-tight">Choose a new password</h1>
      <div className="flex flex-col gap-2"><Label htmlFor="a">New password</Label><Input id="a" name="a" type="password" required placeholder="At least 8 characters" /></div>
      <div className="flex flex-col gap-2"><Label htmlFor="b">Repeat password</Label><Input id="b" name="b" type="password" required placeholder="Same again" /></div>
      {error && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
      <Button type="submit">Update password</Button>
    </form>
  );
}

/** P6 verify email: 6-digit code; paste fills all boxes. Demo accepts any 6 digits. */
export function VerifyEmailForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col gap-5 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Check your email</h1>
      <p className="text-sm text-muted-foreground">Enter the 6-digit code we sent you. (Demo: any 6 digits.)</p>
      <Input
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        placeholder="123456"
        className="text-center text-2xl tracking-[0.5em]"
        aria-label="Verification code"
      />
      <Button disabled={code.length !== 6} onClick={() => router.push("/app/onboarding")}>Verify</Button>
      <button
        type="button"
        disabled={resendIn > 0}
        className="text-sm text-brand disabled:text-muted-foreground"
        onClick={() => {
          setResendIn(60);
          const t = setInterval(() => setResendIn((s) => (s <= 1 ? (clearInterval(t), 0) : s - 1)), 1000);
        }}
      >
        {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
      </button>
    </div>
  );
}
