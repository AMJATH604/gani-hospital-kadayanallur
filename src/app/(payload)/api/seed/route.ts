import { NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";

export async function POST(request: Request) {
  const secret = process.env.PAYLOAD_SECRET;
  const provided = request.headers.get("x-seed-secret");

  if (!secret || provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await seedDatabase();
    return NextResponse.json({ success: true, summary });
  } catch (err) {
    console.error("Seed API error:", err);
    return NextResponse.json(
      { error: "Failed to seed database" },
      { status: 500 }
    );
  }
}
