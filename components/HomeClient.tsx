"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import type { Event, Sport } from "@/types/rundown";
import MatchTable from "@/components/MatchTable";
import { useFavorites } from "@/components/favorites/FavoritesContext";

type HomeClientProps = {
  initialSports: Sport[];
  initialSportId: string;
  initialEvents: Event[];
};

// fetcher prispôsobujeme na API route, ktorá vracia pole Event[]
const fetcher = async (url: string): Promise<Event[]> => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch events");
  }

  const json = await res.json();

  if (Array.isArray(json)) {
    return json as Event[];
  }
  if (Array.isArray(json.events)) {
    return json.events as Event[];
  }
  return [];
};

// label pre ligu (NHL / NBA / atď.)
function getSportLabel(sport?: Sport): string {
  if (!sport) return "Neznáma liga";

  return (
    (sport as any).title ??
    (sport as any).group ??
    (sport as any).league ??
    (sport as any).sport_name ??
    (sport as any).key ??
    `Šport ${sport.sport_id}`
  );
}

export default function HomeClient({
  initialSports,
  initialSportId,
  initialEvents,
}: HomeClientProps) {
  const [selectedSportId, setSelectedSportId] = useState(initialSportId);

  // obľúbené zápasy z contextu
  const { favorites } = useFavorites();
  const favoriteIds = favorites.map((f) => f.id);

  // čas poslednej aktualizácie – string, aby sa dal pekne vypísať
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const { data, isLoading } = useSWR<Event[]>(
    selectedSportId ? `/api/events?sportId=${selectedSportId}` : null,
    fetcher,
    {
      fallbackData: initialEvents,
      refreshInterval: 15000, // 15s auto refresh
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      onSuccess: () => {
        // onSuccess beží aj na serveri, preto robíme kontrolu na window
        if (typeof window !== "undefined") {
          setLastUpdated(new Date().toLocaleTimeString("sk-SK"));
        }
      },
    }
  );

  const events = data ?? [];
  const safeSports = initialSports ?? [];

  // nech je vždy pole
  const safeEvents: Event[] = Array.isArray(events) ? events : [];

  // počty
  const totalCount = safeEvents.length;

  const liveCount = safeEvents.filter((e) => {
    const raw =
      (e as any).score?.event_status ??
      (e as any).event_status ??
      (e as any).status ??
      "";
    const lower = String(raw).toLowerCase();

    return (
      lower.includes("in_progress") ||
      lower.includes("live") ||
      lower.includes("1st") ||
      lower.includes("2nd") ||
      lower.includes("3rd") ||
      lower.includes("ot") ||
      lower.includes("half")
    );
  }).length;

  const favoritesCount = safeEvents.filter((e) =>
    favoriteIds.includes(
      String((e as any).event_id ?? (e as any).id ?? "")
    )
  ).length;

  // QUICK TABS – prvých pár športov
  const topSports = useMemo(() => safeSports.slice(0, 6), [safeSports]);

  const selectedSport = safeSports.find(
    (s) => String(s.sport_id) === selectedSportId
  );

  function handleChangeSport(id: string) {
    setSelectedSportId(id);
    // SWR sám zmení key a refetchne dáta
  }

  return (
    <div className="space-y-6">
      {/* QUICK TABS pre top športy */}
      <div className="flex flex-wrap gap-2">
        {topSports.map((sport) => {
          const id = String(sport.sport_id);
          const active = id === selectedSportId;
          const label = getSportLabel(sport);

          return (
            <button
              key={id}
              type="button"
              onClick={() => handleChangeSport(id)}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium border transition ${
                active
                  ? "border-emerald-400 bg-emerald-500/10 text-emerald-200"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400 hover:text-emerald-200"
              }`}
            >
              <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                LG
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ŠTATISTICKÉ KARTIČKY */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
            Zápasy
          </p>
          <p className="mt-1 text-3xl font-bold">{totalCount}</p>
          <p className="mt-1 text-xs text-slate-400">
            Vybraná liga: {getSportLabel(selectedSport)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
            Live
          </p>
          <p className="mt-1 text-3xl font-bold text-emerald-400">
            {liveCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Aktuálne prebiehajúce zápasy
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
            Obľúbené
          </p>
          <p className="mt-1 text-3xl font-bold text-amber-300">
            {favoritesCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Zápasy označené hviezdičkou
          </p>
        </div>
      </div>

      {/* FILTER ŠPORTU + INFO O POSLEDNEJ AKTUALIZÁCII */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Liga</span>
          <select
            value={selectedSportId}
            onChange={(e) => handleChangeSport(e.target.value)}
            className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-100 outline-none focus:border-emerald-400"
          >
            {safeSports.map((sport) => (
              <option key={sport.sport_id} value={sport.sport_id}>
                {getSportLabel(sport)}
              </option>
            ))}
          </select>
        </div>

        {lastUpdated && (
          <p className="text-[10px] text-slate-500">
            Posledná automatická aktualizácia: {lastUpdated}
          </p>
        )}
      </div>

      {/* TABUĽKA ZÁPASOV */}
      <MatchTable
        events={safeEvents}
        sport={selectedSport}
        isLoading={isLoading}
      />
    </div>
  );
}
