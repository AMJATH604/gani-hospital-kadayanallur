"use server";

import {
  ensureHmsTables,
  getHmsPool,
  type HmsLabReport,
  type HmsPharmacyItem,
} from "@/lib/hms-db";

async function seedPhase3Defaults() {
  const pool = getHmsPool();

  const labCount = await pool.query("SELECT count(*)::int as c FROM hms_lab_reports");
  if (labCount.rows[0].c === 0) {
    await pool.query(`
      INSERT INTO hms_lab_reports (patient_name, phone, test_name, category, ordered_by, result_summary, status)
      VALUES
      ('Kamala Devi', '9876543210', 'Complete Blood Count (CBC) & Hb', 'lab', 'Dr. Baseera Banu', 'Hb: 11.8 g/dL · WBC: 7,400/cumm · Normal', 'ready'),
      ('Kamala Devi', '9876543210', 'Antenatal Growth & Doppler Scan', 'radiology', 'Dr. Jayanthi Sai Krishna', 'Single live fetus · Growth matches 28 wks · Normal AFI', 'ready'),
      ('Mohamed Ali', '9789012345', 'Fasting & PP Blood Sugar (HbA1c)', 'lab', 'Dr. A. Usman', '', 'pending')
    `);
  }

  const pharmCount = await pool.query("SELECT count(*)::int as c FROM hms_pharmacy_items");
  if (pharmCount.rows[0].c === 0) {
    await pool.query(`
      INSERT INTO hms_pharmacy_items (medicine_name, category, stock_qty, reorder_level, expiry_date, unit_price)
      VALUES
      ('Tab. Folic Acid 5mg', 'Maternity', 180, 40, '2027-09-30', 3),
      ('Tab. Iron + Calcium', 'Maternity', 140, 40, '2027-08-31', 8),
      ('Tab. Paracetamol 500mg', 'General', 250, 50, '2027-11-30', 2),
      ('Cap. Amoxicillin 500mg', 'Antibiotic', 15, 30, '2027-03-31', 12),
      ('Inj. Vitamin K (Newborn)', 'NICU / Pediatric', 24, 15, '2027-06-30', 45)
    `);
  }
}

export async function getHmsLabReports(phoneFilter?: string): Promise<HmsLabReport[]> {
  await ensureHmsTables();
  await seedPhase3Defaults();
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
  await seedPhase3Defaults();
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
