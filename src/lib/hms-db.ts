import { Pool } from "pg";

const cleanEnv = (v?: string) => (v || "").trim().replace(/^["']|["']$/g, "");

declare global {
  var __ganiHmsPool: Pool | undefined;
}

export function getHmsPool(): Pool {
  if (!global.__ganiHmsPool) {
    const uri = cleanEnv(process.env.DATABASE_URI);
    const isLocal = uri.includes("localhost") || uri.includes("127.0.0.1");
    global.__ganiHmsPool = new Pool({
      connectionString: uri,
      max: 3,
      idleTimeoutMillis: 10000,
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

let tablesReady = false;

export async function ensureHmsTables(): Promise<void> {
  if (tablesReady) return;
  const pool = getHmsPool();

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
