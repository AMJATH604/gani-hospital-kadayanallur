import { NextResponse } from "next/server";
import { getHmsSession } from "@/lib/hms-auth";
import { ensureHmsTables, getHmsPool } from "@/lib/hms-db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getHmsSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const attId = Number(id);
  if (!attId || Number.isNaN(attId)) {
    return NextResponse.json({ error: "Invalid file ID" }, { status: 400 });
  }

  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    "SELECT file_name, mime_type, file_data FROM hms_lab_attachments WHERE id = $1 LIMIT 1",
    [attId]
  );

  if (res.rows.length === 0) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const row = res.rows[0];
  const bytes = new Uint8Array(row.file_data as Buffer);
  const safeName = String(row.file_name || "report").replace(/["\r\n]/g, "");

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": String(row.mime_type || "application/octet-stream"),
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
