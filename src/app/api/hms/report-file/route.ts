import { NextResponse } from "next/server";
import { getHmsSession } from "@/lib/hms-auth";
import { ensureHmsTables, getHmsPool } from "@/lib/hms-db";

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export async function POST(req: Request) {
  const session = await getHmsSession();
  if (!session || session.role === "patient") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const patientName = String(formData.get("patientName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const testName = String(formData.get("testName") || "").trim();
    const category = String(formData.get("category") || "radiology") === "lab" ? "lab" : "radiology";
    const orderedBy = String(formData.get("orderedBy") || "Outside / External Center").trim();
    const notes = String(formData.get("notes") || "").trim();

    if (!(file instanceof File) || !patientName || !phone || !testName) {
      return NextResponse.json(
        { error: "Patient Name, Phone, Test Name, and File are required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only PDF, JPG, PNG, or WebP files are supported." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 5 MB." },
        { status: 400 }
      );
    }

    await ensureHmsTables();
    const pool = getHmsPool();
    const buf = Buffer.from(await file.arrayBuffer());

    const attRes = await pool.query(
      `INSERT INTO hms_lab_attachments (file_name, mime_type, file_data)
       VALUES ($1, $2, $3)
       RETURNING id`,
      [file.name, file.type, buf]
    );
    const attId = Number(attRes.rows[0].id);
    const attachmentUrl = `/api/hms/report-file/${attId}`;
    const summaryText = notes || `External report attached: ${file.name}`;

    const repRes = await pool.query(
      `INSERT INTO hms_lab_reports
        (patient_name, phone, test_name, category, ordered_by, result_summary, attachment_url, attachment_name, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'ready')
       RETURNING id`,
      [
        patientName,
        phone,
        testName,
        category,
        orderedBy,
        summaryText,
        attachmentUrl,
        file.name,
      ]
    );
    const reportId = Number(repRes.rows[0].id);
    await pool.query(
      "UPDATE hms_lab_attachments SET report_id = $1 WHERE id = $2",
      [reportId, attId]
    );

    return NextResponse.json({
      success: true,
      reportId,
      attachmentUrl,
    });
  } catch (err) {
    console.error("Upload outside report error:", err);
    return NextResponse.json(
      { error: "Failed to upload outside report." },
      { status: 500 }
    );
  }
}
