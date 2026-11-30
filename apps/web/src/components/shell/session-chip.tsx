"use client";

import Link from "next/link";
import { LogOut } from "lucide-react";
import { apiConfigured, signOut, useSession } from "@/lib/api";

/** Who is signed in. Shows "Sample data" with a sign-in link when the API is set up but no one has signed in. */
export function SessionChip({ fallbackInitials, platform }: { fallbackInitials: string; platform: boolean }) {
  const session = useSession();
  const avatar = platform
    ? "flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-[13px] font-semibold text-violet-900"
    : "flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-[13px] font-semibold text-navy-800";

  if (!session) {
    return (
      <>
        {apiConfigured && !platform ? (
          <Link href="/login" className="flex min-h-10 items-center rounded-lg border border-amber-300 bg-amber-50 px-3 text-[13px] font-semibold text-amber-900">
            Sample data · Sign in
          </Link>
        ) : null}
        <div className={avatar}>{fallbackInitials}</div>
      </>
    );
  }

  const initials = session.user.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <>
      <span className="hidden text-[13px] sm:inline">
        <span className="font-semibold">{session.user.name}</span>
        <span className="text-muted"> · {session.tenant.name}</span>
      </span>
      <div className={avatar} title={session.user.email}>{initials}</div>
      <button type="button" onClick={signOut} aria-label="Sign out" className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100">
        <LogOut size={18} aria-hidden="true" />
      </button>
    </>
  );
}
