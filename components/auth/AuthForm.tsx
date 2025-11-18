"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";

type AuthFormProps = {
  initialMode?: Mode;
};

export default function AuthForm({ initialMode = "login" }: AuthFormProps) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, name, password }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.error ?? "Registrácia zlyhala.");
        }

        const loginRes = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (loginRes?.error) {
          throw new Error(loginRes.error);
        }

        router.push("/");
        router.refresh();
        return;
      }

      // LOGIN
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? "Nastala chyba.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
        <h1 className="mb-1 text-center text-xl font-semibold">
          {mode === "login" ? "Prihlásenie" : "Registrácia"}
        </h1>
        <p className="mb-6 text-center text-xs text-slate-400">
          {mode === "login"
            ? "Prihlás sa a sleduj svoje obľúbené zápasy."
            : "Vytvor si účet a sleduj svoje obľúbené zápasy."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1 text-sm">
              <label className="block text-slate-300" htmlFor="name">
                Meno
              </label>
              <input
                id="name"
                type="text"
                className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm outline-none focus:border-emerald-400"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-1 text-sm">
            <label className="block text-slate-300" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm outline-none focus:border-emerald-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1 text-sm">
            <label className="block text-slate-300" htmlFor="password">
              Heslo
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={4}
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm outline-none focus:border-emerald-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading
              ? "Prebieha spracovanie..."
              : mode === "login"
              ? "Prihlásiť sa"
              : "Zaregistrovať sa"}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-slate-400">
          {mode === "login" ? (
            <>
              Nemáš účet?{" "}
              <button
                type="button"
                className="font-semibold text-emerald-300 hover:underline"
                onClick={() => {
                  setMode("register");
                  router.push("/register");
                }}
              >
                Vytvoriť registráciu
              </button>
            </>
          ) : (
            <>
              Už máš účet?{" "}
              <button
                type="button"
                className="font-semibold text-emerald-300 hover:underline"
                onClick={() => {
                  setMode("login");
                  router.push("/login");
                }}
              >
                Prihlásiť sa
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
