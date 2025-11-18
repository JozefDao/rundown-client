import type { Event, Sport, NormalizedTeam } from "@/types/rundown";

const BASE_URL = process.env.RUNDOWN_API_BASE!;
const RAPID_KEY = process.env.THERUNDOWN_API_KEY!;
const RAPID_HOST = process.env.THERUNDOWN_API_HOST!;

// univerzálny helper na volanie The Rundown cez RapidAPI
async function fetchRundown(
  path: string,
  params?: Record<string, string>
): Promise<any> {
  const url = new URL(
    path.startsWith("http") ? path : `${BASE_URL}${path}`
  );

  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v != null) url.searchParams.set(k, v);
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      "X-RapidAPI-Key": RAPID_KEY,
      "X-RapidAPI-Host": RAPID_HOST,
    },
    // žiadna serverová cache
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Rundown API error ${res.status}: ${text}`);
  }

  return res.json();
}

// načítanie športov (NBA, NHL, ...)
export async function getSports(): Promise<Sport[]> {
  const json = await fetchRundown("/sports");
  // API nám väčšinou vracia { sports: [...] }
  if (Array.isArray(json?.sports)) return json.sports as Sport[];
  if (Array.isArray(json)) return json as Sport[];
  return [];
}

// načítanie eventov pre daný šport (podľa dnešného dátumu)
export async function getEventsForSport(sportId: string): Promise<Event[]> {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const json = await fetchRundown(
    `/sports/${sportId}/events/${today}`,
    {
      include: "scores,all_periods",
    }
  );

  // The Rundown má rôzne tvary, najčastejšie json.events
  if (Array.isArray(json?.events)) return json.events as Event[];
  if (Array.isArray(json)) return json as Event[];
  return [];
}

// helper na vytiahnutie tímu z eventu
function getTeamsFromEvent(event: Event): NormalizedTeam[] {
  const raw =
    ((event as any).teams_normalized ??
      (event as any).teams ??
      []) as NormalizedTeam[];

  return Array.isArray(raw) ? raw : [];
}

// nájde nám tím podľa ID v rámci eventov daného športu
export async function getTeamById(params: {
  sportId: string;
  teamId: string | number;
}): Promise<
  | {
      team: NormalizedTeam;
      sport: Sport;
      events: Event[];
    }
  | null
> {
  const { sportId, teamId } = params;

  const [sports, events] = await Promise.all([
    getSports(),
    getEventsForSport(sportId),
  ]);

  let foundTeam: NormalizedTeam | null = null;

  for (const ev of events) {
    const teams = getTeamsFromEvent(ev);
    const match = teams.find(
      (t) => String(t.team_id) === String(teamId)
    );
    if (match) {
      foundTeam = match;
      break;
    }
  }

  if (!foundTeam) {
    return null;
  }

  const sport =
    sports.find((s) => String(s.sport_id) === String(sportId)) ??
    ({
      sport_id: Number(sportId),
      title: `Šport ${sportId}`,
    } as Sport);

  return {
    team: foundTeam,
    sport,
    events,
  };
}
