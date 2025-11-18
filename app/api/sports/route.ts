import { NextResponse } from "next/server";
import { getSports } from "@/lib/rundown";

export async function GET() {
  try {
    const sports = await getSports();
    return NextResponse.json({ sports });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}