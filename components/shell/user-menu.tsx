"use client";

import Link from "next/link";

import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/lib/actions/session";

const initials = (s: string) => s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");

/** Avatar menu: Profile · My plan · Help/Contact · Log out (student); staff get a shorter menu. */
export function UserMenu({ name, email, staff }: { name: string; email: string; staff?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="grid size-9 place-items-center rounded-full bg-brand text-sm font-semibold text-brand-fg" aria-label="Account menu">
        {initials(name || email)}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col">
            <span className="text-sm font-medium text-fg">{name}</span>
            <span className="truncate text-xs font-normal text-muted-foreground">{email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {!staff && (
          <>
            <DropdownMenuItem render={<Link href="/app/profile" />}>Profile</DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/app/plan" />}>My plan</DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/app/predictors/history" />}>Prediction history</DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/contact" />}>Help / Contact</DropdownMenuItem>
          </>
        )}
        {staff && <DropdownMenuItem render={<Link href="/" />}>View public site</DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void signOutAction()}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
