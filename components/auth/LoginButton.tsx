"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function LoginButton() {
  const { data: session, status } = useSession();

  // loading stav
  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <div className="h-7 w-16 rounded-full bg-slate-800 animate-pulse" />
        <div className="h-7 w-20 rounded-full bg-slate-800 animate-pulse" />
      </div>
    );
  }

  // používateľ je prihlásený
  if (session?.user) {
    const name = session.user.name || session.user.email || "Používateľ";

    return (
      <div className="flex items-center gap-3">
        <span className="hidden text-xs text-slate-300 sm:inline">
          Ahoj, <span className="font-medium text-slate-50">{name}</span>
        </span>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="inline-flex items-center rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:border-rose-500 hover:text-rose-300 transition"
        >
          Odhlásiť sa
        </button>
      </div>
    );
  }

  // používateľ NIE je prihlásený - zobrazíme 2 tlačidlá: Prihlásiť / Registrovať
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="inline-flex items-center rounded-full border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:border-emerald-400 hover:text-emerald-200 transition"
      >
        Prihlásiť sa
      </Link>
      <Link
        href="/register"
        className="inline-flex items-center rounded-full border border-emerald-500 bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
      >
        Registrovať sa
      </Link>
    </div>
  );
}
