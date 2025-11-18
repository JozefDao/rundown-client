import RegisterForm from "@/components/auth/RegisterForm";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
        <h1 className="mb-1 text-center text-xl font-semibold">
          Registrácia
        </h1>
        <p className="mb-6 text-center text-xs text-slate-400">
          Vytvor si účet a sleduj svoje obľúbené zápasy.
        </p>

        {/* tu je náš formulár */}
        <RegisterForm />

        <p className="mt-4 text-center text-xs text-slate-400">
          Už máš účet?{" "}
          <Link
            href="/login"
            className="font-semibold text-emerald-300 hover:underline"
          >
            Prihlásiť sa
          </Link>
        </p>
      </div>
    </section>
  );
}
