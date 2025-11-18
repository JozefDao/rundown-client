import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeamById, getEventsForSport } from "@/lib/rundown";
import type { Event } from "@/types/rundown";

interface TeamPageProps {
  params: Promise<{ id: string }>;
}

// jednoduchý typ pre tímy v evente
type AnyTeam = {
  team_id?: number | string;
  name?: string;
  is_home?: boolean;
  is_away?: boolean;
};

// vytiahneme domáci/hosťujúci tím z eventu
function getTeamsFromEvent(event: Event): { home: AnyTeam; away: AnyTeam } {
  const raw =
    ((event as any).teams_normalized ??
      (event as any).teams ??
      []) as AnyTeam[];

  const teams = Array.isArray(raw) ? raw : [];
  const fallbackHome: AnyTeam = { name: "Domáci" };
  const fallbackAway: AnyTeam = { name: "Hostia" };

  const home = teams.find((t) => t?.is_home) ?? teams[0] ?? fallbackHome;
  const away =
    teams.find((t) => t?.is_away) ?? teams[1] ?? teams[0] ?? fallbackAway;

  return { home, away };
}

export default async function TeamPage({ params }: TeamPageProps) {
  const { id } = await params;
  const [sportId, teamId] = id.split("_");

  // detail tímu
  const result = await getTeamById({ sportId, teamId });
  if (!result) return notFound();

  const { team, sport } = result;

  // všetky eventy pre daný šport
  const allEvents = (await getEventsForSport(String(sportId))) as Event[];

  // vyfiltrujeme len tie, kde sa vyskytuje náš tím
  const events = allEvents.filter((e) => {
    const raw =
      ((e as any).teams_normalized ?? (e as any).teams ?? []) as AnyTeam[];
    const teams = Array.isArray(raw) ? raw : [];
    return teams.some(
      (t) => String(t.team_id) === String(teamId)
    );
  });

  // súpiska - rôzne ligy to volajú inak, tak skúšame viaceré polia
  const roster =
    (team as any).players ??
    (team as any).roster ??
    (team as any).squad ??
    [];

  return (
    <div className="space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-300 transition"
      >
        <span aria-hidden>←</span> Späť na prehľad zápasov
      </Link>

      <div>
        <p className="text-xs font-mono text-slate-500">
          ID tímu #{team.team_id} · šport {sportId}
        </p>
        <h2 className="text-2xl font-semibold">{team.name}</h2>
        <p className="text-sm text-slate-400">
          Šport:{" "}
          <span className="font-medium">
            {sport.title ?? sport.group ?? `Šport ${sport.sport_id}`}
          </span>
        </p>
      </div>

      {/* ZÁKLADNÉ INFO O TÍME */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="text-sm font-semibold mb-3">
          Základné informácie o tíme
        </h3>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {team.nickname && (
            <div>
              <dt className="text-slate-400 text-xs uppercase tracking-wide">
                Prezývka
              </dt>
              <dd className="font-medium">{team.nickname}</dd>
            </div>
          )}
          {team.abbreviation && (
            <div>
              <dt className="text-slate-400 text-xs uppercase tracking-wide">
                Skratka
              </dt>
              <dd className="font-mono">{team.abbreviation}</dd>
            </div>
          )}
          <div>
            <dt className="text-slate-400 text-xs uppercase tracking-wide">
              DOMÁCI?
            </dt>
            <dd className="font-medium">
              {(team.is_home && "Áno") ||
                (team.is_away && "Nie, hosťujúci") ||
                "Nešpecifikované"}
            </dd>
          </div>
          <div>
            <dt className="text-slate-400 text-xs uppercase tracking-wide">
              Raw ID
            </dt>
            <dd className="font-mono">{team.team_id}</dd>
          </div>
        </dl>
      </div>

      {/* SÚPISKA */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="text-sm font-semibold mb-2">Súpiska</h3>
        {Array.isArray(roster) && roster.length > 0 ? (
          <table className="w-full text-xs text-slate-200">
            <thead>
              <tr className="text-slate-500">
                <th className="text-left py-1">#</th>
                <th className="text-left py-1">Meno</th>
                <th className="text-left py-1">Pozícia</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((player: any, idx: number) => (
                <tr
                  key={player.player_id ?? idx}
                  className="border-t border-slate-800"
                >
                  <td className="py-1 text-[11px]">
                    {player.jersey ?? player.number ?? "-"}
                  </td>
                  <td className="py-1 text-[11px]">
                    {player.name ?? player.full_name ?? "Neznámy hráč"}
                  </td>
                  <td className="py-1 text-[11px]">
                    {player.position ?? player.pos ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs text-slate-400">
            Súpiska tímu nie je pre tento šport / ligu dostupná v API.
          </p>
        )}
      </div>

      {/* NADCHÁDZAJÚCE / POSLEDNÉ ZÁPASY */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="text-sm font-semibold mb-2">
          Nadchádzajúce / posledné zápasy
        </h3>
        {events.length === 0 ? (
          <p className="text-xs text-slate-400">
            Pre tento tím nemám žiadne zápasy (podľa dostupných dát).
          </p>
        ) : (
          <ul className="space-y-1 text-xs text-slate-200">
            {events.map((e, idx) => {
              const { home, away } = getTeamsFromEvent(e);
              return (
                <li
                  key={(e as any).event_id ?? idx}
                  className="flex justify-between"
                >
                  <span>
                    {away.name} @ {home.name}
                  </span>
                  <span className="text-slate-400">
                    {(e as any).event_date}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* RAW JSON */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <h3 className="text-sm font-semibold mb-2">Raw JSON (tím)</h3>
        <pre className="text-[11px] leading-relaxed text-slate-400 whitespace-pre-wrap break-all font-mono max-h-[320px] overflow-auto">
          {JSON.stringify(team, null, 2)}
        </pre>
      </div>
    </div>
  );
}
