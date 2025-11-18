import type { Sport } from "@/types/rundown";

export function getSportLabel(sport?: Sport | null): string {
  if (!sport) return "Neznámy šport";

  return (
    sport.title ||                // NHL, NBA, ...
    sport.key?.toUpperCase() ||   // nhl -> NHL
    sport.group ||                // Hockey, Basketball...
    `Šport ${sport.sport_id}`     // fallback
  );
}
