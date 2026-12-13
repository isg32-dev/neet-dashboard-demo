"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactAction } from "@/lib/actions/student";

/** P8 /contact: messages land in the admin dashboard's Messages list. */
export function ContactForm() {
  const [state, action, pending] = useActionState(contactAction, null);
  if (state?.ok) return <p className="rounded-xl bg-success-soft px-4 py-3 text-sm text-success">{state.message}</p>;
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2"><Label htmlFor="c-name">Name</Label><Input id="c-name" name="name" required placeholder="e.g. Priya Sharma" /></div>
        <div className="flex flex-col gap-2"><Label htmlFor="c-email">Email</Label><Input id="c-email" name="email" type="email" required placeholder="you@example.com" /></div>
      </div>
      <div className="flex flex-col gap-2"><Label htmlFor="c-msg">Message</Label><Textarea id="c-msg" name="message" required minLength={5} placeholder="How can we help?" className="min-h-32" /></div>
      {state && !state.ok && <p className="text-sm text-danger">{state.error}</p>}
      <Button type="submit" disabled={pending} className="self-start">{pending ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
