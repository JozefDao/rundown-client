import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventsForSport } from "@/lib/rundown";
import type { Event } from "@/types/rundown";

const TIME_ZONE = "Europe/Bratislava";

function formatDateLocal(dateStr?: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return new Intl.DateTimeFormat("sk-SK", {
    timeZone: TIME_ZONE,
    dateStyle: "full",
    timeStyle: "short",
  }).format(d);
}

function getLeagueName(event: Event) {
  return (
    (event as any).league_name ??
    (event as any).league_display ??
    (event as any).league ??
    (event as any).sport_title ??
    `Šport ${event.sport_id}`
  );
}

type AnyTeam = {
  team_id?: number | string;
  name?: string;
  is_home?: boolean;
  is_away?: boolean;
};

function getTeams(event: Event): { home: AnyTeam; away: AnyTeam } {
  const raw =
    ((event as any).teams_normalized ??
      (event as any).teams ??
      []) as AnyTeam[];

  const teams = Array.isArray(raw) ? raw : [];

  const fallbackHome: AnyTeam = { name: "Domáci" };
  const fallbackAway: AnyTeam = { name: "Hostia" };

  const home =
    teams.find((t) => t?.is_home) ?? teams[0] ?? fallbackHome;

  const away =
    teams.find((t) => t?.is_away) ??
    teams[1] ??
    teams[0] ??
    fallbackAway;

  return { home, away };
}

function formatStatus(status?: string | null) {
  if (!status) return "naplánovaný";
  return status
    .replace(/^STATUS_/, "")
    .replace(/_/g, " ")
    .toLowerCase();
}

// params je Promise
type MatchPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MatchPage({ params }: MatchPageProps) {
  // tu ho rozbalíme
  const { id } = await params;

  if (!id) return notFound();

  const [sportId, eventId] = id.split("_");
  if (!sportId || !eventId) return notFound();

  // načítame všetky zápasy pre daný šport a nájdeme náš event
  const events = await getEventsForSport(String(sportId));
  const event =
    events.find(
      (e) =>
        String((e as any).event_id ?? (e as any).id) === String(eventId)
    ) ?? null;

  if (!event) return notFound();

  const { home, away } = getTeams(event);
  const league = getLeagueName(event);

  const score = (event as any).score ?? {};
  const homeScore = score.score_home ?? score.home_score ?? null;
  const awayScore = score.score_away ?? score.away_score ?? null;

  const statusRaw: string | undefined = score.event_status;
  const statusNice = formatStatus(statusRaw);

  const homeTeamLink = home.team_id
    ? `/team/${sportId}_${home.team_id}`
    : null;
  const awayTeamLink = away.team_id
    ? `/team/${sportId}_${away.team_id}`
    : null;

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-300 transition"
      >
        <span aria-hidden>←</span> Späť na prehľad zápasov
      </Link>

      <div>
        <p className="text-xs font-mono text-slate-500">
          ID zápasu #{(event as any).event_id ?? eventId} · šport {sportId}
        </p>
        <h2 className="text-2xl font-semibold">
          {away.name ?? "Hostia"} @ {home.name ?? "Domáci"}
        </h2>
        <p className="text-sm text-slate-400">{league}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* základné info */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <h3 className="text-sm font-semibold mb-2">Základné informácie</h3>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-slate-400">Dátum & čas (lokálny)</dt>
              <dd className="font-medium">
                {formatDateLocal((event as any).event_date)}
              </dd>
              <dd className="text-xs text-slate-500 font-mono">
                {TIME_ZONE}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">ID</dt>
              <dd className="font-medium">{league}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Status</dt>
              <dd className="text-xs font-mono text-slate-200">
                {statusRaw ?? "STATUS_SCHEDULED"} ({statusNice})
              </dd>
            </div>
          </dl>
        </div>

        {/* skóre */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <h3 className="text-sm font-semibold mb-2">Skóre</h3>
          {homeScore !== null || awayScore !== null ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Hostia
                </p>
                <p className="text-base font-semibold">{away.name}</p>
                {awayTeamLink && (
                  <Link
                    href={awayTeamLink}
                    className="text-xs text-emerald-300 hover:underline"
                  >
                    Detail tímu
                  </Link>
                )}
              </div>
              <div className="text-3xl font-bold">
                {awayScore ?? "-"}
                <span className="mx-2 text-slate-500 text-base">:</span>
                {homeScore ?? "-"}
              </div>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Domáci
                </p>
                <p className="text-base font-semibold">{home.name}</p>
                {homeTeamLink && (
                  <Link
                    href={homeTeamLink}
                    className="text-xs text-emerald-300 hover:underline"
                  >
                    Detail tímu
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Skóre zatiaľ nie je dostupné.
            </p>
          )}
        </div>
      </div>

      {/* technické info */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="text-sm font-semibold mb-2">Technické údaje</h3>
        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Sport ID</dt>
            <dd className="font-mono">{sportId}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Event ID</dt>
            <dd className="font-mono">
              {(event as any).event_id ?? eventId}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Time zone</dt>
            <dd className="font-mono">{TIME_ZONE}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Status raw</dt>
            <dd className="font-mono">
              {statusRaw ?? "STATUS_SCHEDULED"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
