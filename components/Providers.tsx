"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { FavoritesProvider } from "@/components/favorites/FavoritesContext";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <FavoritesProvider>{children}</FavoritesProvider>
    </SessionProvider>
  );
}