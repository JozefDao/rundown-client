import { NextResponse } from "next/server";
import { getEventsForSport } from "@/lib/rundown";

// toto nám vypne všetky Next caches pre túto route
export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sportId = searchParams.get("sportId") ?? "4"; // fallback napr. na basketbal

  try {
    const events = await getEventsForSport(sportId);

    // vraciame priamo pole, nie { events: [...] }
    return NextResponse.json(events);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to load events from TheRundown" },
      { status: 500 }
    );
  }
}
