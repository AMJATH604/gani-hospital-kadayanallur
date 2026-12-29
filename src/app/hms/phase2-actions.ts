"use server";

import { getHmsSession } from "@/lib/hms-auth";
import {
  ensureHmsTables,
  getHmsPool,
  getTodayIstDate,
  type HmsBed,
  type HmsInvoice,
  type HmsInvoiceItem,
  type HmsIpdLog,
  type HmsMaternityCase,
  type HmsOtCase,
  type HmsPatient,
} from "@/lib/hms-db";

async function seedPhase2Defaults() {
  const pool = getHmsPool();

  // 1. Seed 30 beds if empty (16 General, 6 AC Private, 4 Labor Ward, 4 NICU)
  const bedCount = await pool.query("SELECT count(*)::int as c FROM hms_beds");
  if (bedCount.rows[0].c === 0) {
    const wards: Array<{ name: HmsBed["wardName"]; prefix: string; count: number }> = [
      { name: "General Ward", prefix: "GW", count: 16 },
      { name: "AC Private", prefix: "AC", count: 6 },
      { name: "Labor Ward", prefix: "LW", count: 4 },
      { name: "NICU", prefix: "NICU", count: 4 },
    ];
    for (const w of wards) {
      for (let i = 1; i <= w.count; i++) {
        const bedNum = `${w.prefix}-${String(i).padStart(2, "0")}`;
        await pool.query(
          `INSERT INTO hms_beds (ward_name, bed_number, status, patient_name, patient_phone, doctor_name, admitted_at)
           VALUES ($1,$2,'available','','','',NULL)
           ON CONFLICT (bed_number) DO NOTHING`,
          [w.name, bedNum]
        );
      }
    }
  }
}

// --- Patients EMR ---
export async function getHmsPatients(search?: string): Promise<HmsPatient[]> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const q = search?.trim();
  const res = q
    ? await pool.query(
        `SELECT * FROM hms_patients
         WHERE full_name ILIKE $1 OR phone ILIKE $1 OR uhid ILIKE $1
         ORDER BY id DESC LIMIT 50`,
        [`%${q}%`]
      )
    : await pool.query("SELECT * FROM hms_patients ORDER BY id DESC LIMIT 50");

  return res.rows.map((r) => ({
    id: Number(r.id),
    uhid: String(r.uhid),
    fullName: String(r.full_name),
    phone: String(r.phone),
    age: r.age ? Number(r.age) : null,
    gender: r.gender ? String(r.gender) : null,
    bloodGroup: r.blood_group ? String(r.blood_group) : null,
    address: r.address ? String(r.address) : null,
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  }));
}

export async function registerHmsPatient(input: {
  fullName: string;
  phone: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
}): Promise<{ success: boolean; uhid?: string }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const countRes = await pool.query("SELECT count(*)::int as c FROM hms_patients");
  const nextNum = countRes.rows[0].c + 1;
  const uhid = `GH-${new Date().getFullYear()}-${String(nextNum).padStart(4, "0")}`;

  await pool.query(
    `INSERT INTO hms_patients (uhid, full_name, phone, age, gender, blood_group, address)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [
      uhid,
      input.fullName.trim(),
      input.phone.trim(),
      input.age || null,
      input.gender || null,
      input.bloodGroup || null,
      input.address || null,
    ]
  );

  return { success: true, uhid };
}

// --- 30-Bed IPD Map ---
export async function getHmsBeds(): Promise<HmsBed[]> {
  await ensureHmsTables();
  await seedPhase2Defaults();
  const pool = getHmsPool();
  const res = await pool.query("SELECT * FROM hms_beds ORDER BY id ASC");
  return res.rows.map((r) => ({
    id: Number(r.id),
    wardName: String(r.ward_name) as HmsBed["wardName"],
    bedNumber: String(r.bed_number),
    status: String(r.status) as HmsBed["status"],
    patientName: String(r.patient_name || ""),
    patientPhone: String(r.patient_phone || ""),
    doctorName: String(r.doctor_name || ""),
    admittedAt: r.admitted_at ? new Date(String(r.admitted_at)).toISOString() : null,
  }));
}

export async function updateHmsBed(input: {
  bedId: number;
  status: HmsBed["status"];
  patientName?: string;
  patientPhone?: string;
  doctorName?: string;
}): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const isOccupied = input.status === "occupied";
  await pool.query(
    `UPDATE hms_beds
     SET status = $1,
         patient_name = $2,
         patient_phone = $3,
         doctor_name = $4,
         admitted_at = $5
     WHERE id = $6`,
    [
      input.status,
      isOccupied ? input.patientName || "" : "",
      isOccupied ? input.patientPhone || "" : "",
      isOccupied ? input.doctorName || "" : "",
      isOccupied ? new Date().toISOString() : null,
      input.bedId,
    ]
  );
  return { success: true };
}

// --- Maternity ANC/Delivery & OT ---
export async function getMaternityAndOtData(): Promise<{
  cases: HmsMaternityCase[];
  otCases: HmsOtCase[];
}> {
  await ensureHmsTables();
  await seedPhase2Defaults();
  const pool = getHmsPool();
  const [mRes, oRes] = await Promise.all([
    pool.query("SELECT * FROM hms_maternity_cases ORDER BY id DESC LIMIT 30"),
    pool.query("SELECT * FROM hms_ot_schedule ORDER BY id DESC LIMIT 20"),
  ]);

  return {
    cases: mRes.rows.map((r) => ({
      id: Number(r.id),
      patientName: String(r.patient_name),
      phone: String(r.phone),
      caseType: String(r.case_type) as "anc" | "delivery",
      lmpDate: String(r.lmp_date || ""),
      eddDate: String(r.edd_date || ""),
      riskTag: String(r.risk_tag || "Normal"),
      deliveryType: String(r.delivery_type || ""),
      babyGender: String(r.baby_gender || ""),
      birthWeight: String(r.birth_weight || ""),
      apgar: String(r.apgar || ""),
      nicuAdmitted: Boolean(r.nicu_admitted),
      doctorName: String(r.doctor_name || "Dr. Baseera Banu"),
      notes: String(r.notes || ""),
      createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
    })),
    otCases: oRes.rows.map((r) => ({
      id: Number(r.id),
      patientName: String(r.patient_name),
      procedureName: String(r.procedure_name),
      departmentName: String(r.department_name),
      surgeonName: String(r.surgeon_name),
      anesthetistName: String(r.anesthetist_name || "On-Call"),
      scheduledDate: String(r.scheduled_date),
      scheduledTime: String(r.scheduled_time),
      status: String(r.status) as HmsOtCase["status"],
    })),
  };
}

export async function addMaternityCase(input: {
  patientName: string;
  phone: string;
  caseType: "anc" | "delivery";
  lmpDate?: string;
  eddDate?: string;
  riskTag?: string;
  deliveryType?: string;
  babyGender?: string;
  birthWeight?: string;
  apgar?: string;
  nicuAdmitted?: boolean;
  doctorName?: string;
  notes?: string;
}): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `INSERT INTO hms_maternity_cases
      (patient_name, phone, case_type, lmp_date, edd_date, risk_tag, delivery_type, baby_gender, birth_weight, apgar, nicu_admitted, doctor_name, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      input.patientName.trim(),
      input.phone.trim(),
      input.caseType,
      input.lmpDate || "",
      input.eddDate || "",
      input.riskTag || "Normal",
      input.deliveryType || "",
      input.babyGender || "",
      input.birthWeight || "",
      input.apgar || "",
      Boolean(input.nicuAdmitted),
      input.doctorName || "Dr. Baseera Banu",
      input.notes || "",
    ]
  );
  return { success: true };
}

export async function addOtSchedule(input: {
  patientName: string;
  procedureName: string;
  departmentName: string;
  surgeonName: string;
  scheduledDate: string;
  scheduledTime: string;
}): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `INSERT INTO hms_ot_schedule (patient_name, procedure_name, department_name, surgeon_name, scheduled_date, scheduled_time)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [
      input.patientName.trim(),
      input.procedureName.trim(),
      input.departmentName,
      input.surgeonName,
      input.scheduledDate,
      input.scheduledTime,
    ]
  );
  return { success: true };
}

export async function updateOtStatus(
  id: number,
  status: HmsOtCase["status"]
): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("UPDATE hms_ot_schedule SET status = $1 WHERE id = $2", [status, id]);
  return { success: true };
}

// --- Billing & Invoices ---
export async function getHmsInvoices(): Promise<HmsInvoice[]> {
  await ensureHmsTables();
  await seedPhase2Defaults();
  const pool = getHmsPool();
  const res = await pool.query("SELECT * FROM hms_invoices ORDER BY id DESC LIMIT 40");
  return res.rows.map((r) => ({
    id: Number(r.id),
    invoiceNo: String(r.invoice_no),
    patientName: String(r.patient_name),
    phone: String(r.phone),
    category: String(r.category),
    items: (r.items_json as HmsInvoiceItem[]) || [],
    totalAmount: Number(r.total_amount),
    advancePaid: Number(r.advance_paid),
    paymentMode: String(r.payment_mode) as HmsInvoice["paymentMode"],
    status: String(r.status) as HmsInvoice["status"],
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  }));
}

export async function createHmsInvoice(input: {
  patientName: string;
  phone: string;
  category: string;
  items: HmsInvoiceItem[];
  advancePaid: number;
  paymentMode: HmsInvoice["paymentMode"];
}): Promise<{ success: boolean; invoiceNo?: string }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const countRes = await pool.query("SELECT count(*)::int as c FROM hms_invoices");
  const invoiceNo = `INV-${new Date().getFullYear()}-${String(countRes.rows[0].c + 1).padStart(4, "0")}`;
  const totalAmount = input.items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  const status: HmsInvoice["status"] =
    input.advancePaid >= totalAmount
      ? "paid"
      : input.advancePaid > 0
        ? "partial"
        : "pending";

  await pool.query(
    `INSERT INTO hms_invoices (invoice_no, patient_name, phone, category, items_json, total_amount, advance_paid, payment_mode, status)
     VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9)`,
    [
      invoiceNo,
      input.patientName.trim(),
      input.phone.trim(),
      input.category,
      JSON.stringify(input.items),
      totalAmount,
      input.advancePaid,
      input.paymentMode,
      status,
    ]
  );
  return { success: true, invoiceNo };
}

export async function settleHmsInvoice(id: number): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    "UPDATE hms_invoices SET advance_paid = total_amount, status = 'paid' WHERE id = $1",
    [id]
  );
  return { success: true };
}

export async function deleteHmsPatient(
  patientId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || session.role !== "admin") {
    return { success: false, error: "Only Administrator can delete UHID patients." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_patients WHERE id = $1", [patientId]);
  return { success: true };
}

export async function deleteMaternityCase(
  caseId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "doctor"].includes(session.role)) {
    return { success: false, error: "Unauthorized to delete maternity records." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_maternity_cases WHERE id = $1", [caseId]);
  return { success: true };
}

export async function deleteOtCase(
  otId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "doctor"].includes(session.role)) {
    return { success: false, error: "Unauthorized to delete OT schedules." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_ot_schedule WHERE id = $1", [otId]);
  return { success: true };
}

export async function deleteHmsInvoice(
  invoiceId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || session.role !== "admin") {
    return { success: false, error: "Only Administrator can delete invoices." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_invoices WHERE id = $1", [invoiceId]);
  return { success: true };
}

// --- IPD Ward Rounds & Sugar/BP Follow-Up Log ---
export async function getIpdLogsForBed(bedId: number): Promise<HmsIpdLog[]> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    "SELECT * FROM hms_ipd_logs WHERE bed_id = $1 ORDER BY id DESC LIMIT 40",
    [bedId]
  );
  return res.rows.map((r) => ({
    id: Number(r.id),
    bedId: Number(r.bed_id),
    bedNumber: String(r.bed_number),
    patientName: String(r.patient_name),
    patientPhone: String(r.patient_phone || ""),
    recordedBy: String(r.recorded_by || ""),
    bp: String(r.bp || ""),
    sugarGrbs: String(r.sugar_grbs || ""),
    temp: String(r.temp || ""),
    spo2: String(r.spo2 || ""),
    pulse: String(r.pulse || ""),
    ivOrInsulin: String(r.iv_or_insulin || ""),
    clinicalNotes: String(r.clinical_notes || ""),
    nextCheckAt: String(r.next_check_at || ""),
    recordedAt: r.recorded_at ? new Date(String(r.recorded_at)).toISOString() : "",
  }));
}

export async function addIpdLog(input: {
  bedId: number;
  bedNumber: string;
  patientName: string;
  patientPhone: string;
  bp?: string;
  sugarGrbs?: string;
  temp?: string;
  spo2?: string;
  pulse?: string;
  ivOrInsulin?: string;
  clinicalNotes?: string;
  nextCheckAt?: string;
}): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "doctor", "nurse"].includes(session.role)) {
    return { success: false, error: "Only Doctor, Nurse, or Admin can record IPD rounds." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `INSERT INTO hms_ipd_logs
      (bed_id, bed_number, patient_name, patient_phone, recorded_by, bp, sugar_grbs, temp, spo2, pulse, iv_or_insulin, clinical_notes, next_check_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      input.bedId,
      input.bedNumber,
      input.patientName,
      input.patientPhone,
      session.name,
      input.bp || "",
      input.sugarGrbs || "",
      input.temp || "",
      input.spo2 || "",
      input.pulse || "",
      input.ivOrInsulin || "",
      input.clinicalNotes || "",
      input.nextCheckAt || "",
    ]
  );
  return { success: true };
}

export async function updateHmsPatient(input: {
  id: number;
  fullName: string;
  phone: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
}): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `UPDATE hms_patients
     SET full_name = $1, phone = $2, age = $3, gender = $4, blood_group = $5, address = $6
     WHERE id = $7`,
    [
      input.fullName.trim(),
      input.phone.trim(),
      input.age || null,
      input.gender || null,
      input.bloodGroup || null,
      input.address || null,
      input.id,
    ]
  );
  return { success: true };
}

export async function transferHmsBed(
  fromBedId: number,
  toBedId: number
): Promise<{ success: boolean; error?: string }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const fromRes = await pool.query("SELECT * FROM hms_beds WHERE id = $1", [fromBedId]);
  const toRes = await pool.query("SELECT * FROM hms_beds WHERE id = $1", [toBedId]);
  const fromBed = fromRes.rows[0];
  const toBed = toRes.rows[0];
  if (!fromBed || !toBed || toBed.status !== "available") {
    return { success: false, error: "Target bed is not available." };
  }

  await pool.query(
    `UPDATE hms_beds
     SET status = 'occupied', patient_name = $1, patient_phone = $2, doctor_name = $3, admitted_at = $4
     WHERE id = $5`,
    [
      fromBed.patient_name,
      fromBed.patient_phone,
      fromBed.doctor_name,
      fromBed.admitted_at || new Date().toISOString(),
      toBedId,
    ]
  );
  await pool.query(
    `UPDATE hms_beds
     SET status = 'cleaning', patient_name = '', patient_phone = '', doctor_name = '', admitted_at = NULL
     WHERE id = $1`,
    [fromBedId]
  );
  return { success: true };
}

export async function getPatientProfileByPhone(phone: string): Promise<HmsPatient | null> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 6) return null;
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT * FROM hms_patients
     WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
     ORDER BY id DESC LIMIT 1`,
    [digits]
  );
  if (res.rows.length === 0) return null;
  const r = res.rows[0];
  return {
    id: Number(r.id),
    uhid: String(r.uhid),
    fullName: String(r.full_name),
    phone: String(r.phone),
    age: r.age ? Number(r.age) : null,
    gender: r.gender ? String(r.gender) : null,
    bloodGroup: r.blood_group ? String(r.blood_group) : null,
    address: r.address ? String(r.address) : null,
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  };
}

export async function getPatientInvoicesByPhone(phone: string): Promise<HmsInvoice[]> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 6) return [];
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT * FROM hms_invoices
     WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
     ORDER BY id DESC LIMIT 30`,
    [digits]
  );
  return res.rows.map((r) => ({
    id: Number(r.id),
    invoiceNo: String(r.invoice_no),
    patientName: String(r.patient_name),
    phone: String(r.phone),
    category: String(r.category || "OPD"),
    items: (r.items_json as HmsInvoiceItem[]) || [],
    totalAmount: Number(r.total_amount),
    advancePaid: Number(r.advance_paid),
    paymentMode: String(r.payment_mode || "upi") as HmsInvoice["paymentMode"],
    status: String(r.status || "paid") as HmsInvoice["status"],
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  }));
}
