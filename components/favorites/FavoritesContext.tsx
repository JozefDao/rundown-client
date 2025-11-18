"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type MatchSummary = {
  id: string;        // napr. event.event_id ako string
  sportId: string;   // napr. event.sport_id ako string
  homeName: string;
  awayName: string;
  date: string;      // event.event_date
};

type FavoritesContextValue = {
  favorites: MatchSummary[];
  toggleFavorite: (match: MatchSummary) => void;
  isFavorite: (id: string) => boolean;
};

const FavoritesContext = createContext<FavoritesContextValue | undefined>(
  undefined,
);

const STORAGE_KEY = "rundown-favorites-v1";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<MatchSummary[]>([]);

  // načítanie z localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as MatchSummary[];
      if (Array.isArray(parsed)) {
        setFavorites(parsed);
      }
    } catch (err) {
      console.error("Chyba pri načítaní obľúbených", err);
    }
  }, []);

  // uloženie do localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (err) {
      console.error("Chyba pri ukladaní obľúbených", err);
    }
  }, [favorites]);

  const toggleFavorite = (match: MatchSummary) => {
    setFavorites((prev) => {
      const exists = prev.some((m) => m.id === match.id);
      if (exists) {
        return prev.filter((m) => m.id !== match.id);
      }
      return [...prev, match];
    });
  };

  const isFavorite = (id: string) => favorites.some((m) => m.id === id);

  const value: FavoritesContextValue = {
    favorites,
    toggleFavorite,
    isFavorite,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites musí byť použitý vo vnútri <FavoritesProvider>");
  }
  return ctx;
}