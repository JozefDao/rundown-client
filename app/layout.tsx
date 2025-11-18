import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";
import LoginButton from "@/components/auth/LoginButton";
import Link from "next/link";

export const metadata: Metadata = {
  title: "The Rundown Live",
  description:
    "Športové dáta v reálnom čase",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sk">
      <body className="min-h-screen bg-slate-950 text-slate-50">
        <Providers>
          <div className="min-h-screen flex flex-col">
            {/* HEADER s LoginButton */}
            <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
              <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500 text-xs font-bold">
                    TR
                  </div>
                  <div className="leading-tight">
                    <div className="text-[11px] uppercase tracking-[0.26em] text-emerald-300">
                      The Rundown Live
                    </div>
                    <div className="text-sm font-medium text-slate-100">
                      Športové dáta v reálnom čase
                    </div>
                  </div>
                </div>

                {/* TU používame LoginButton */}
                <LoginButton />
              </div>
            </header>

            {/* OBSAH STRÁNKY */}
            <main className="flex-1 bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
              <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
                {children}
              </div>
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}