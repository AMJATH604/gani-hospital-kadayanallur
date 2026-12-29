import { Pool } from "pg";

const cleanEnv = (v?: string) => (v || "").trim().replace(/^["']|["']$/g, "");

declare global {
  var __ganiHmsPool: Pool | undefined;
}

export function getHmsPool(): Pool {
  if (!global.__ganiHmsPool) {
    let uri = cleanEnv(process.env.DATABASE_URI);
    const isLocal = uri.includes("localhost") || uri.includes("127.0.0.1");
    if (uri.includes("pooler.supabase.com:5432")) {
      uri = uri.replace("pooler.supabase.com:5432", "pooler.supabase.com:6543");
    }
    global.__ganiHmsPool = new Pool({
      connectionString: uri,
      max: 1,
      idleTimeoutMillis: 3000,
      connectionTimeoutMillis: 10000,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return global.__ganiHmsPool;
}

export interface HmsVitals {
  bp?: string;
  pulse?: string;
  temp?: string;
  spo2?: string;
  weight?: string;
  lmp?: string;
}

export interface HmsOpdToken {
  id: number;
  tokenCode: string;
  patientId: number | null;
  patientName: string;
  phone: string;
  age: number | null;
  gender: string | null;
  doctorSlug: string;
  doctorName: string;
  departmentName: string;
  roomLabel: string;
  appointmentId: number | null;
  queueDate: string;
  status: "waiting" | "in_consultation" | "completed" | "skipped";
  isEmergency: boolean;
  vitals: HmsVitals;
  complaints: string;
  diagnosis: string;
  prescription: string;
  labOrders: string;
  followUpDate: string;
  notes: string;
  createdAt: string;
  calledAt: string | null;
}

export interface HmsBed {
  id: number;
  wardName: "General Ward" | "AC Private" | "Labor Ward" | "NICU";
  bedNumber: string;
  status: "available" | "occupied" | "cleaning";
  patientName: string;
  patientPhone: string;
  doctorName: string;
  admittedAt: string | null;
}

export interface HmsPatient {
  id: number;
  uhid: string;
  fullName: string;
  phone: string;
  age: number | null;
  gender: string | null;
  bloodGroup: string | null;
  address: string | null;
  createdAt: string;
}

export interface HmsMaternityCase {
  id: number;
  patientName: string;
  phone: string;
  caseType: "anc" | "delivery";
  lmpDate: string;
  eddDate: string;
  riskTag: string;
  deliveryType: string;
  babyGender: string;
  birthWeight: string;
  apgar: string;
  nicuAdmitted: boolean;
  doctorName: string;
  notes: string;
  createdAt: string;
}

export interface HmsOtCase {
  id: number;
  patientName: string;
  procedureName: string;
  departmentName: string;
  surgeonName: string;
  anesthetistName: string;
  scheduledDate: string;
  scheduledTime: string;
  status: "scheduled" | "in_ot" | "completed";
}

export interface HmsInvoiceItem {
  label: string;
  amount: number;
}

export interface HmsInvoice {
  id: number;
  invoiceNo: string;
  patientName: string;
  phone: string;
  category: string;
  items: HmsInvoiceItem[];
  totalAmount: number;
  advancePaid: number;
  paymentMode: "cash" | "upi" | "card";
  status: "paid" | "partial" | "pending";
  createdAt: string;
}

export interface HmsLabReport {
  id: number;
  patientName: string;
  phone: string;
  testName: string;
  category: "lab" | "radiology";
  orderedBy: string;
  resultSummary: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: "pending" | "ready";
  createdAt: string;
}

export interface HmsPharmacyItem {
  id: number;
  medicineName: string;
  category: string;
  stockQty: number;
  reorderLevel: number;
  expiryDate: string;
  unitPrice: number;
}

export interface HmsStaffMember {
  id: number;
  fullName: string;
  loginId: string;
  role: "admin" | "doctor" | "nurse" | "front_office" | "lab" | "pharmacist" | "billing";
  subtitle: string;
  doctorSlug: string;
  isActive: boolean;
  createdAt: string;
}

export interface HmsDischargeMed {
  medicine: string;
  dosage: string;
  timing: string;
  days: string;
}

export interface HmsDischargeSummary {
  id: number;
  summaryNo: string;
  patientName: string;
  phone: string;
  uhid: string;
  ageGender: string;
  wardBed: string;
  admittingDoctor: string;
  admissionDate: string;
  dischargeDate: string;
  dischargeType: "Recovered" | "Referred" | "LAMA";
  chiefComplaints: string;
  finalDiagnosis: string;
  proceduresOrDelivery: string;
  hospitalCourse: string;
  vitalsAtDischarge: string;
  medications: HmsDischargeMed[];
  adviceAndDiet: string;
  warningSigns: string;
  followUpDate: string;
  status: "draft" | "finalized";
  finalizedBy: string;
  createdAt: string;
}

export interface HmsIpdLog {
  id: number;
  bedId: number;
  bedNumber: string;
  patientName: string;
  patientPhone: string;
  recordedBy: string;
  bp: string;
  sugarGrbs: string;
  temp: string;
  spo2: string;
  pulse: string;
  ivOrInsulin: string;
  clinicalNotes: string;
  nextCheckAt: string;
  recordedAt: string;
}

export interface HmsExpense {
  id: number;
  expenseDate: string;
  category: string;
  description: string;
  amount: number;
  paymentMode: "cash" | "upi" | "bank";
  recordedBy: string;
  createdAt: string;
}

let tablesReady = false;

export async function ensureHmsTables(): Promise<void> {
  if (tablesReady) return;
  const pool = getHmsPool();

  const check = await pool.query(
    `SELECT (
      to_regclass('public.hms_staff') IS NOT NULL
      AND to_regclass('public.hms_discharge_summaries') IS NOT NULL
      AND to_regclass('public.hms_ipd_logs') IS NOT NULL
      AND to_regclass('public.hms_expenses') IS NOT NULL
      AND to_regclass('public.hms_lab_attachments') IS NOT NULL
    ) AS ready`
  );
  if (check.rows[0]?.ready) {
    tablesReady = true;
    return;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_patients (
      id SERIAL PRIMARY KEY,
      uhid VARCHAR(32) UNIQUE NOT NULL,
      full_name VARCHAR(255) NOT NULL,
      phone VARCHAR(32) NOT NULL,
      age INTEGER,
      gender VARCHAR(24),
      blood_group VARCHAR(16),
      address TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_opd_tokens (
      id SERIAL PRIMARY KEY,
      token_code VARCHAR(32) NOT NULL,
      patient_id INTEGER REFERENCES hms_patients(id) ON DELETE SET NULL,
      patient_name VARCHAR(255) NOT NULL,
      phone VARCHAR(32) NOT NULL,
      age INTEGER,
      gender VARCHAR(24),
      doctor_slug VARCHAR(120) NOT NULL,
      doctor_name VARCHAR(255) NOT NULL,
      department_name VARCHAR(255) NOT NULL,
      room_label VARCHAR(32) DEFAULT 'OP-1',
      appointment_id INTEGER,
      queue_date DATE NOT NULL DEFAULT CURRENT_DATE,
      status VARCHAR(32) NOT NULL DEFAULT 'waiting',
      is_emergency BOOLEAN DEFAULT FALSE,
      vitals_json JSONB DEFAULT '{}'::jsonb,
      complaints TEXT DEFAULT '',
      diagnosis TEXT DEFAULT '',
      prescription TEXT DEFAULT '',
      lab_orders TEXT DEFAULT '',
      follow_up_date VARCHAR(32) DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      called_at TIMESTAMPTZ
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_beds (
      id SERIAL PRIMARY KEY,
      ward_name VARCHAR(64) NOT NULL,
      bed_number VARCHAR(32) UNIQUE NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'available',
      patient_name VARCHAR(255) DEFAULT '',
      patient_phone VARCHAR(32) DEFAULT '',
      doctor_name VARCHAR(255) DEFAULT '',
      admitted_at TIMESTAMPTZ
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_maternity_cases (
      id SERIAL PRIMARY KEY,
      patient_name VARCHAR(255) NOT NULL,
      phone VARCHAR(32) NOT NULL,
      case_type VARCHAR(32) NOT NULL DEFAULT 'anc',
      lmp_date VARCHAR(32) DEFAULT '',
      edd_date VARCHAR(32) DEFAULT '',
      risk_tag VARCHAR(64) DEFAULT 'Normal',
      delivery_type VARCHAR(64) DEFAULT '',
      baby_gender VARCHAR(32) DEFAULT '',
      birth_weight VARCHAR(32) DEFAULT '',
      apgar VARCHAR(32) DEFAULT '',
      nicu_admitted BOOLEAN DEFAULT FALSE,
      doctor_name VARCHAR(255) DEFAULT 'Dr. Baseera Banu',
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_ot_schedule (
      id SERIAL PRIMARY KEY,
      patient_name VARCHAR(255) NOT NULL,
      procedure_name VARCHAR(255) NOT NULL,
      department_name VARCHAR(120) NOT NULL,
      surgeon_name VARCHAR(255) NOT NULL,
      anesthetist_name VARCHAR(255) DEFAULT 'On-Call Anesthesiologist',
      scheduled_date VARCHAR(32) NOT NULL,
      scheduled_time VARCHAR(32) NOT NULL,
      status VARCHAR(32) NOT NULL DEFAULT 'scheduled',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_invoices (
      id SERIAL PRIMARY KEY,
      invoice_no VARCHAR(32) UNIQUE NOT NULL,
      patient_name VARCHAR(255) NOT NULL,
      phone VARCHAR(32) NOT NULL,
      category VARCHAR(64) NOT NULL DEFAULT 'OPD',
      items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      total_amount INTEGER NOT NULL DEFAULT 0,
      advance_paid INTEGER NOT NULL DEFAULT 0,
      payment_mode VARCHAR(24) NOT NULL DEFAULT 'upi',
      status VARCHAR(24) NOT NULL DEFAULT 'paid',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_lab_reports (
      id SERIAL PRIMARY KEY,
      patient_name VARCHAR(255) NOT NULL,
      phone VARCHAR(32) NOT NULL,
      test_name VARCHAR(255) NOT NULL,
      category VARCHAR(32) NOT NULL DEFAULT 'lab',
      ordered_by VARCHAR(255) DEFAULT 'Dr. Baseera Banu',
      result_summary TEXT DEFAULT '',
      status VARCHAR(24) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_pharmacy_items (
      id SERIAL PRIMARY KEY,
      medicine_name VARCHAR(255) NOT NULL,
      category VARCHAR(64) NOT NULL DEFAULT 'Tablet',
      stock_qty INTEGER NOT NULL DEFAULT 0,
      reorder_level INTEGER NOT NULL DEFAULT 20,
      expiry_date VARCHAR(32) NOT NULL DEFAULT '',
      unit_price INTEGER NOT NULL DEFAULT 10,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_staff (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      login_id VARCHAR(64) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(32) NOT NULL,
      subtitle VARCHAR(255) DEFAULT '',
      doctor_slug VARCHAR(120) DEFAULT '',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_discharge_summaries (
      id SERIAL PRIMARY KEY,
      summary_no VARCHAR(32) UNIQUE NOT NULL,
      patient_name VARCHAR(255) NOT NULL,
      phone VARCHAR(32) NOT NULL,
      uhid VARCHAR(32) DEFAULT '',
      age_gender VARCHAR(64) DEFAULT '',
      ward_bed VARCHAR(64) DEFAULT '',
      admitting_doctor VARCHAR(255) DEFAULT 'Dr. Baseera Banu',
      admission_date VARCHAR(32) DEFAULT '',
      discharge_date VARCHAR(32) DEFAULT '',
      discharge_type VARCHAR(32) NOT NULL DEFAULT 'Recovered',
      chief_complaints TEXT DEFAULT '',
      final_diagnosis TEXT DEFAULT '',
      procedures_or_delivery TEXT DEFAULT '',
      hospital_course TEXT DEFAULT '',
      vitals_at_discharge TEXT DEFAULT '',
      medications_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      advice_and_diet TEXT DEFAULT '',
      warning_signs TEXT DEFAULT '',
      follow_up_date VARCHAR(32) DEFAULT '',
      status VARCHAR(24) NOT NULL DEFAULT 'draft',
      finalized_by VARCHAR(255) DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_ipd_logs (
      id SERIAL PRIMARY KEY,
      bed_id INTEGER NOT NULL,
      bed_number VARCHAR(32) NOT NULL,
      patient_name VARCHAR(255) NOT NULL,
      patient_phone VARCHAR(32) DEFAULT '',
      recorded_by VARCHAR(255) DEFAULT '',
      bp VARCHAR(32) DEFAULT '',
      sugar_grbs VARCHAR(64) DEFAULT '',
      temp VARCHAR(32) DEFAULT '',
      spo2 VARCHAR(32) DEFAULT '',
      pulse VARCHAR(32) DEFAULT '',
      iv_or_insulin TEXT DEFAULT '',
      clinical_notes TEXT DEFAULT '',
      next_check_at VARCHAR(64) DEFAULT '',
      recorded_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    ALTER TABLE hms_lab_reports ADD COLUMN IF NOT EXISTS attachment_url TEXT DEFAULT '';
  `);
  await pool.query(`
    ALTER TABLE hms_lab_reports ADD COLUMN IF NOT EXISTS attachment_name VARCHAR(255) DEFAULT '';
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_lab_attachments (
      id SERIAL PRIMARY KEY,
      report_id INTEGER,
      file_name VARCHAR(255) NOT NULL,
      mime_type VARCHAR(120) NOT NULL,
      file_data BYTEA NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hms_expenses (
      id SERIAL PRIMARY KEY,
      expense_date VARCHAR(32) NOT NULL,
      category VARCHAR(64) NOT NULL,
      description TEXT DEFAULT '',
      amount INTEGER NOT NULL DEFAULT 0,
      payment_mode VARCHAR(24) NOT NULL DEFAULT 'cash',
      recorded_by VARCHAR(255) DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  tablesReady = true;
}

export function getTodayIstDate(): string {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().split("T")[0];
}

export function getDeptPrefix(departmentName: string): string {
  const lower = departmentName.toLowerCase();
  if (lower.includes("obstetrics") || lower.includes("gyne")) return "OBG";
  if (lower.includes("pediatric")) return "PED";
  if (lower.includes("cardio")) return "CAR";
  if (lower.includes("radiology")) return "RAD";
  if (lower.includes("ent")) return "ENT";
  if (lower.includes("surgery")) return "SUR";
  if (lower.includes("urology")) return "URO";
  if (lower.includes("emergency")) return "EMG";
  return "GEN";
}

export function getDefaultRoom(doctorSlug: string): string {
  if (doctorSlug === "dr-baseera-banu") return "OP-1";
  if (doctorSlug === "dr-usman") return "OP-2";
  if (doctorSlug === "dr-packiya-selvam") return "OP-3";
  if (doctorSlug === "dr-jayanthi-sai-krishna" || doctorSlug === "dr-shamim") return "SCAN-1";
  return "OP-4";
}

export function mapTokenRow(row: Record<string, unknown>): HmsOpdToken {
  return {
    id: Number(row.id),
    tokenCode: String(row.token_code),
    patientId: row.patient_id ? Number(row.patient_id) : null,
    patientName: String(row.patient_name),
    phone: String(row.phone),
    age: row.age !== null && row.age !== undefined ? Number(row.age) : null,
    gender: row.gender ? String(row.gender) : null,
    doctorSlug: String(row.doctor_slug),
    doctorName: String(row.doctor_name),
    departmentName: String(row.department_name),
    roomLabel: String(row.room_label || "OP-1"),
    appointmentId: row.appointment_id ? Number(row.appointment_id) : null,
    queueDate: row.queue_date ? String(row.queue_date).slice(0, 10) : getTodayIstDate(),
    status: String(row.status || "waiting") as HmsOpdToken["status"],
    isEmergency: Boolean(row.is_emergency),
    vitals: (row.vitals_json as HmsVitals) || {},
    complaints: String(row.complaints || ""),
    diagnosis: String(row.diagnosis || ""),
    prescription: String(row.prescription || ""),
    labOrders: String(row.lab_orders || ""),
    followUpDate: String(row.follow_up_date || ""),
    notes: String(row.notes || ""),
    createdAt: row.created_at ? new Date(String(row.created_at)).toISOString() : "",
    calledAt: row.called_at ? new Date(String(row.called_at)).toISOString() : null,
  };
}
