"use server";

import {
  ensureHmsTables,
  getHmsPool,
  getTodayIstDate,
  type HmsBed,
  type HmsInvoice,
  type HmsInvoiceItem,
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
        const isSampleOccupied = bedNum === "AC-01" || bedNum === "GW-02" || bedNum === "NICU-01";
        await pool.query(
          `INSERT INTO hms_beds (ward_name, bed_number, status, patient_name, patient_phone, doctor_name, admitted_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7)
           ON CONFLICT (bed_number) DO NOTHING`,
          [
            w.name,
            bedNum,
            isSampleOccupied ? "occupied" : "available",
            bedNum === "AC-01"
              ? "Meena Kumari"
              : bedNum === "GW-02"
                ? "Ayesha Begum"
                : bedNum === "NICU-01"
                  ? "Baby of Ayesha"
                  : "",
            bedNum === "AC-01" ? "9876501122" : bedNum === "GW-02" ? "9842199887" : "",
            isSampleOccupied ? "Dr. Baseera Banu" : "",
            isSampleOccupied ? new Date().toISOString() : null,
          ]
        );
      }
    }
  }

  // 2. Seed sample maternity ANC/Delivery & OT if empty
  const matCount = await pool.query("SELECT count(*)::int as c FROM hms_maternity_cases");
  if (matCount.rows[0].c === 0) {
    await pool.query(
      `INSERT INTO hms_maternity_cases (patient_name, phone, case_type, lmp_date, edd_date, risk_tag, doctor_name, notes)
       VALUES ('Kamala Devi', '9876543210', 'anc', '2026-06-12', '2027-03-19', 'Normal', 'Dr. Baseera Banu', '28-week growth scan normal')`
    );
    await pool.query(
      `INSERT INTO hms_maternity_cases (patient_name, phone, case_type, risk_tag, delivery_type, baby_gender, birth_weight, apgar, nicu_admitted, doctor_name, notes)
       VALUES ('Meena Kumari', '9876501122', 'delivery', 'Normal', 'Normal Delivery', 'Female', '3.1 kg', '9/10', false, 'Dr. Baseera Banu', 'Healthy mother and baby')`
    );
  }

  const otCount = await pool.query("SELECT count(*)::int as c FROM hms_ot_schedule");
  if (otCount.rows[0].c === 0) {
    await pool.query(
      `INSERT INTO hms_ot_schedule (patient_name, procedure_name, department_name, surgeon_name, scheduled_date, scheduled_time, status)
       VALUES ('Kavitha S.', 'Elective LSCS (C-Section)', 'Obstetrics & Gynecology', 'Dr. Baseera Banu', $1, '11:30 AM', 'scheduled')`,
      [getTodayIstDate()]
    );
  }

  // 3. Seed sample invoices if empty
  const invCount = await pool.query("SELECT count(*)::int as c FROM hms_invoices");
  if (invCount.rows[0].c === 0) {
    await pool.query(
      `INSERT INTO hms_invoices (invoice_no, patient_name, phone, category, items_json, total_amount, advance_paid, payment_mode, status)
       VALUES
       ('INV-2026-0001', 'Kamala Devi', '9876543210', 'OPD', $1::jsonb, 500, 500, 'upi', 'paid'),
       ('INV-2026-0002', 'Meena Kumari', '9876501122', 'Maternity', $2::jsonb, 12000, 5000, 'cash', 'partial')
       ON CONFLICT (invoice_no) DO NOTHING`,
      [
        JSON.stringify([
          { label: "OB-GYN Consultation", amount: 300 },
          { label: "CBC & Blood Sugar", amount: 200 },
        ]),
        JSON.stringify([
          { label: "AC Private Room Advance (2 Days)", amount: 4000 },
          { label: "Delivery & Nursing Package", amount: 8000 },
        ]),
      ]
    );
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
