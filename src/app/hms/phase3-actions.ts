"use server";

import { getHmsSession } from "@/lib/hms-auth";
import {
  ensureHmsTables,
  getHmsPool,
  type HmsLabReport,
  type HmsPharmacyItem,
} from "@/lib/hms-db";

export async function getHmsLabReports(phoneFilter?: string): Promise<HmsLabReport[]> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const cleanPhone = phoneFilter?.replace(/\D/g, "").slice(-10);

  const res = cleanPhone
    ? await pool.query(
        "SELECT * FROM hms_lab_reports WHERE phone LIKE $1 ORDER BY id DESC LIMIT 20",
        [`%${cleanPhone}`]
      )
    : await pool.query("SELECT * FROM hms_lab_reports ORDER BY id DESC LIMIT 40");

  return res.rows.map((r) => ({
    id: Number(r.id),
    patientName: String(r.patient_name),
    phone: String(r.phone),
    testName: String(r.test_name),
    category: String(r.category) as "lab" | "radiology",
    orderedBy: String(r.ordered_by || ""),
    resultSummary: String(r.result_summary || ""),
    attachmentUrl: r.attachment_url ? String(r.attachment_url) : undefined,
    attachmentName: r.attachment_name ? String(r.attachment_name) : undefined,
    status: String(r.status) as "pending" | "ready",
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  }));
}

export async function createLabOrder(input: {
  patientName: string;
  phone: string;
  testName: string;
  category: "lab" | "radiology";
  orderedBy: string;
}): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `INSERT INTO hms_lab_reports (patient_name, phone, test_name, category, ordered_by, status)
     VALUES ($1,$2,$3,$4,$5,'pending')`,
    [
      input.patientName.trim(),
      input.phone.trim(),
      input.testName.trim(),
      input.category,
      input.orderedBy,
    ]
  );
  return { success: true };
}

export async function publishLabResult(
  id: number,
  resultSummary: string
): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    "UPDATE hms_lab_reports SET result_summary = $1, status = 'ready' WHERE id = $2",
    [resultSummary.trim(), id]
  );
  return { success: true };
}

export async function getHmsPharmacyItems(): Promise<HmsPharmacyItem[]> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query("SELECT * FROM hms_pharmacy_items ORDER BY id ASC");
  return res.rows.map((r) => ({
    id: Number(r.id),
    medicineName: String(r.medicine_name),
    category: String(r.category),
    stockQty: Number(r.stock_qty),
    reorderLevel: Number(r.reorder_level),
    expiryDate: String(r.expiry_date || ""),
    unitPrice: Number(r.unit_price),
  }));
}

export async function adjustPharmacyStock(
  id: number,
  delta: number
): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    "UPDATE hms_pharmacy_items SET stock_qty = GREATEST(0, stock_qty + $1), updated_at = NOW() WHERE id = $2",
    [delta, id]
  );
  return { success: true };
}

export async function addPharmacyItem(input: {
  medicineName: string;
  category: string;
  stockQty: number;
  reorderLevel: number;
  expiryDate: string;
  unitPrice: number;
}): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `INSERT INTO hms_pharmacy_items (medicine_name, category, stock_qty, reorder_level, expiry_date, unit_price)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [
      input.medicineName.trim(),
      input.category,
      input.stockQty,
      input.reorderLevel,
      input.expiryDate,
      input.unitPrice,
    ]
  );
  return { success: true };
}

export async function deleteLabReport(
  reportId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "doctor", "lab"].includes(session.role)) {
    return { success: false, error: "Unauthorized to delete lab orders." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_lab_reports WHERE id = $1", [reportId]);
  return { success: true };
}

export async function deletePharmacyItem(
  itemId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "pharmacist"].includes(session.role)) {
    return { success: false, error: "Unauthorized to delete pharmacy items." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_pharmacy_items WHERE id = $1", [itemId]);
  return { success: true };
}

export async function recordPharmacySale(input: {
  patientName: string;
  phone: string;
  paymentMode: "cash" | "upi" | "card";
  items: Array<{ itemId: number; medicineName: string; qty: number; unitPrice: number }>;
}): Promise<{ success: boolean; invoiceNo?: string; totalAmount?: number; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "pharmacist"].includes(session.role)) {
    return { success: false, error: "Unauthorized to record pharmacy sales." };
  }
  if (input.items.length === 0) {
    return { success: false, error: "Select at least one medicine." };
  }

  await ensureHmsTables();
  const pool = getHmsPool();

  // Deduct stock for each sold medicine
  for (const it of input.items) {
    await pool.query(
      "UPDATE hms_pharmacy_items SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW() WHERE id = $2",
      [Math.max(1, it.qty), it.itemId]
    );
  }

  const invoiceItems = input.items.map((it) => ({
    label: `${it.medicineName} x ${it.qty}`,
    amount: it.qty * it.unitPrice,
  }));
  const totalAmount = invoiceItems.reduce((s, i) => s + i.amount, 0);

  const countRes = await pool.query("SELECT count(*)::int as c FROM hms_invoices");
  const year = new Date().getFullYear();
  const invoiceNo = `INV-${year}-${String(countRes.rows[0].c + 1).padStart(4, "0")}`;

  await pool.query(
    `INSERT INTO hms_invoices (invoice_no, patient_name, phone, category, items_json, total_amount, advance_paid, payment_mode, status)
     VALUES ($1,$2,$3,'Pharmacy',$4::jsonb,$5,$5,$6,'paid')`,
    [
      invoiceNo,
      input.patientName.trim() || "Walk-In Pharmacy",
      input.phone.trim() || "—",
      JSON.stringify(invoiceItems),
      totalAmount,
      input.paymentMode,
    ]
  );

  return { success: true, invoiceNo, totalAmount };
}
