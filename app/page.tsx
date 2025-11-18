import HomeClient from "@/components/HomeClient";
import { getSports, getEventsForSport } from "@/lib/rundown";
import type { Sport, Event } from "@/types/rundown";

export const dynamic = "force-dynamic";

export default async function Page() {
  // všetky športy z API
  const sports: Sport[] = (await getSports()) ?? [];

  // len aktívne športy
  const activeSports: Sport[] = sports.filter(
    (s) => s && s.active !== false
  );

  // zobrazíme len prvých 6 – tie, pri ktorých vieme,
  //    že vo free pláne najčastejšie chodia zápasy
  const displayedSports: Sport[] = activeSports.slice(0, 6);

  // fallback, keby náhodou bolo menej športov
  const defaultSport =
    displayedSports[0] ?? activeSports[0] ?? null;

  const defaultSportId = defaultSport
    ? String(defaultSport.sport_id)
    : "";

  // úvodné eventy pre default sport
  let initialEvents: Event[] = [];
  if (defaultSportId) {
    initialEvents = (await getEventsForSport(defaultSportId)) ?? [];
  }

  // HomeClient – pracuje už len s "displayedSports"
  return (
    <HomeClient
      initialSports={displayedSports}
      initialSportId={defaultSportId}
      initialEvents={initialEvents}
    />
  );
}
