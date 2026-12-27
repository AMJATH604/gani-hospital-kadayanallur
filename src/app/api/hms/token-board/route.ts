import { NextResponse } from "next/server";
import { getTodayOpdTokens } from "@/app/hms/actions";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tokens = await getTodayOpdTokens();
    return NextResponse.json({ tokens, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Token board API error:", error);
    return NextResponse.json({ tokens: [], error: "Failed to load queue" }, { status: 500 });
  }
}
