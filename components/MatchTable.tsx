"use client";

import Link from "next/link";
import type { Event, Sport } from "@/types/rundown";
import { useFavorites } from "@/components/favorites/FavoritesContext";

type MatchTableProps = {
  events: Event[];
  sport?: Sport;
  isLoading: boolean;
};

type NormalizedTeam = {
  team_id?: number | string;
  name?: string;
  is_home?: boolean;
  is_away?: boolean;
};

const LIVE_STATUSES = [
  "in_progress",
  "status_in_progress",
  "live",
  "halftime",
  "2nd_half",
  "ot",
];

const FINISHED_STATUSES = ["final", "finished", "status_final", "full_time", "ft"];

function formatDateLocal(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return new Intl.DateTimeFormat("sk-SK", {
    timeZone: "Europe/Bratislava",
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

function getStatusInfo(event: Event) {
  const raw =
    (event as any).score?.event_status ??
    (event as any).event_status ??
    (event as any).status ??
    "";
  const lower = String(raw).toLowerCase();

  if (LIVE_STATUSES.includes(lower)) {
    return { label: "LIVE", kind: "live" as const };
  }
  if (FINISHED_STATUSES.includes(lower)) {
    return { label: "Final", kind: "finished" as const };
  }
  if (!raw) {
    return { label: "Scheduled", kind: "scheduled" as const };
  }
  return { label: String(raw), kind: "other" as const };
}

function pickTeams(event: Event): { home: NormalizedTeam; away: NormalizedTeam } {
  const teamsNormalized = (event as any).teams_normalized as
    | NormalizedTeam[]
    | undefined;
  const teamsRaw = (event as any).teams as NormalizedTeam[] | undefined;

  const teams: NormalizedTeam[] =
    teamsNormalized && teamsNormalized.length > 0
      ? teamsNormalized
      : teamsRaw && teamsRaw.length > 0
      ? teamsRaw
      : [];

  const home =
    teams.find((t) => t.is_home) ??
    (teams[0] as NormalizedTeam | undefined);
  const away =
    teams.find((t) => t.is_away) ??
    (teams[1] as NormalizedTeam | undefined) ??
    teams[0];

  return {
    home:
      home ??
      ({
        team_id: -1,
        name: "Domáci",
      } as NormalizedTeam),
    away:
      away ??
      ({
        team_id: -2,
        name: "Hostia",
      } as NormalizedTeam),
  };
}

type StatusInfo =
  | { label: string; kind: "live" }
  | { label: string; kind: "finished" }
  | { label: string; kind: "scheduled" }
  | { label: string; kind: "other" };

function StatusBadge({ info }: { info: StatusInfo }) {
  const { label, kind } = info;
  let classes =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide";

  if (kind === "live") {
    classes +=
      " bg-red-500/20 text-red-200 border border-red-500/60 animate-pulse";
  } else if (kind === "finished") {
    classes += " bg-slate-700/50 text-slate-100 border border-slate-500/60";
  } else if (kind === "scheduled") {
    classes += " bg-emerald-500/10 text-emerald-200 border border-emerald-500/40";
  } else {
    classes += " bg-slate-800 text-slate-200 border border-slate-600";
  }

  return <span className={classes}>{label}</span>;
}

function getSportLabel(sport?: Sport, fallbackId?: number | string) {
  if (!sport) return fallbackId ? `Liga ${fallbackId}` : "Neznáma liga";

  return (
    (sport as any).title ??
    (sport as any).group ??
    (sport as any).league ??
    (sport as any).sport_name ??
    (sport as any).key ??
    (fallbackId ? `Liga ${fallbackId}` : "Neznáma liga")
  );
}

export default function MatchTable({ events, sport, isLoading }: MatchTableProps) {
  const { isFavorite, toggleFavorite } = useFavorites();

  if (isLoading && events.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300">
        Načítavam zápasy pre vybranú ligu...
      </div>
    );
  }

  if (!isLoading && events.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300">
        Pre vybranú ligu momentálne nie sú dostupné žiadne zápasy. Skús inú
        ligu alebo sa vráť neskôr.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/90 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 py-2 text-[11px] text-slate-300">
        <div className="font-semibold uppercase tracking-[0.18em] text-slate-400">
          Zápasy
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden text-slate-400 sm:inline">
            Liga:&nbsp;
            <span className="font-medium text-slate-100">
              {getSportLabel(sport, (events[0] as any)?.sport_id)}
            </span>
          </span>
          <span className="text-slate-500">
            Kliknutím na riadok otvoríš detail zápasu. Hviezdičkou si pridáš
            zápas medzi obľúbené.
          </span>
        </div>
      </div>

      <div className="divide-y divide-slate-800 text-xs">
        {events.map((event) => {
          const statusInfo = getStatusInfo(event);
          const { home, away } = pickTeams(event);

          const score = (event as any).score ?? {};
          const homeScore = score.score_home ?? score.home_score ?? null;
          const awayScore = score.score_away ?? score.away_score ?? null;

          const isLive = statusInfo.kind === "live";

          const id = String(
            (event as any).event_id ?? (event as any).id ?? ""
          );
          const sportIdStr = String(
            (event as any).sport_id ?? (sport as any)?.sport_id ?? ""
          );
          const favorite = isFavorite(id);

          const href = `/match/${sportIdStr}_${id}`;

          const eventDate = String((event as any).event_date ?? "");

          return (
            <Link
              key={id}
              href={href}
              className={`flex items-stretch gap-3 px-3 py-2.5 transition-colors hover:bg-slate-900/70 ${
                isLive ? "border-l-4 border-emerald-400" : ""
              }`}
            >
              {/* ČAS + LIGA */}
              <div className="flex w-32 flex-col justify-center gap-0.5 text-[11px] text-slate-400">
                <div className="font-medium text-slate-100">
                  {formatDateLocal(eventDate)}
                </div>
                <div className="truncate text-[10px] text-slate-400">
                  {getSportLabel(sport, (event as any).sport_id)}
                </div>
              </div>

              {/* TÍMY + SKÓRE */}
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-[13px] text-slate-100">
                    {home.name ?? "Domáci"}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    {homeScore !== null && (
                      <span className="min-w-[1.5rem] text-right text-slate-50">
                        {homeScore}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-[13px] text-slate-100">
                    {away.name ?? "Hostia"}
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold">
                    {awayScore !== null && (
                      <span className="min-w-[1.5rem] text-right text-slate-50">
                        {awayScore}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* STATUS + OBĽÚBENÉ */}
              <div className="flex w-32 flex-col items-end justify-center gap-2">
                <StatusBadge info={statusInfo} />

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFavorite({
                      id,
                      sportId: sportIdStr,
                      homeName: home.name ?? "Domáci",
                      awayName: away.name ?? "Hostia",
                      date: eventDate,
                    });
                  }}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-base ${
                    favorite
                      ? "border-amber-400 bg-amber-500/20 text-amber-300"
                      : "border-slate-600 bg-slate-900 text-slate-400 hover:border-amber-400 hover:text-amber-300"
                  }`}
                  aria-label={
                    favorite
                      ? "Odstrániť z obľúbených"
                      : "Pridať medzi obľúbené"
                  }
                >
                  {favorite ? "★" : "☆"}
                </button>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
