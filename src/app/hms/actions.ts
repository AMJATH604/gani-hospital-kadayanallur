"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ensureHmsTables,
  getDefaultRoom,
  getDeptPrefix,
  getHmsPool,
  getTodayIstDate,
  mapTokenRow,
  type HmsOpdToken,
  type HmsVitals,
} from "@/lib/hms-db";
import {
  getHmsSession,
  HMS_COOKIE_NAME,
  HMS_ROLE_PRESETS,
  signHmsSession,
  type HmsRole,
  type HmsSessionUser,
} from "@/lib/hms-auth";
import { INITIAL_DOCTORS } from "@/lib/constants";

export async function loginHmsRole(
  role: HmsRole,
  customPhone?: string
): Promise<{ redirectTo: string }> {
  const preset =
    HMS_ROLE_PRESETS.find((r) => r.role === role) || HMS_ROLE_PRESETS[0];

  const user: HmsSessionUser = {
    role: preset.role,
    name: preset.name,
    subtitle: preset.subtitle,
    doctorSlug: preset.doctorSlug,
    phone: customPhone?.trim() || preset.phone,
    uhid: preset.uhid,
  };

  const store = await cookies();
  store.set(HMS_COOKIE_NAME, signHmsSession(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  if (role === "patient") return { redirectTo: "/portal" };
  if (role === "front_office") return { redirectTo: "/hms/front-office" };
  if (role === "doctor") return { redirectTo: "/hms/doctor" };
  if (role === "nurse") return { redirectTo: "/hms/nurse" };
  if (role === "lab") return { redirectTo: "/hms/lab" };
  if (role === "pharmacist") return { redirectTo: "/hms/pharmacy" };
  if (role === "billing") return { redirectTo: "/hms/billing" };
  return { redirectTo: "/hms" };
}

export async function loginPatientPortal(
  phone: string,
  uhid: string
): Promise<{ success: boolean; redirectTo?: string; error?: string }> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  const cleanUhid = uhid.trim().toUpperCase();
  if (digits.length < 6 || !cleanUhid) {
    return {
      success: false,
      error: "Please enter both your registered Mobile Number and UHID.",
    };
  }

  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT id, uhid, full_name, phone
     FROM hms_patients
     WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
       AND UPPER(uhid) = $2
     LIMIT 1`,
    [digits, cleanUhid]
  );

  if (res.rows.length === 0) {
    return {
      success: false,
      error: "Mobile Number and UHID do not match our hospital records.",
    };
  }

  const pat = res.rows[0];
  const user: HmsSessionUser = {
    role: "patient",
    name: String(pat.full_name),
    subtitle: `Patient Portal · UHID ${String(pat.uhid)}`,
    phone: String(pat.phone),
    uhid: String(pat.uhid),
  };

  const store = await cookies();
  store.set(HMS_COOKIE_NAME, signHmsSession(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, redirectTo: "/portal" };
}

export async function logoutHms() {
  const store = await cookies();
  store.delete(HMS_COOKIE_NAME);
  redirect("/hms/login");
}

async function ensureDemoSeededForToday(today: string) {
  const pool = getHmsPool();
  const countRes = await pool.query(
    "SELECT count(*)::int as c FROM hms_opd_tokens WHERE queue_date = $1",
    [today]
  );
  if (countRes.rows[0].c > 0) return;

  // Ensure demo patient Kamala Devi exists
  const patRes = await pool.query(
    `INSERT INTO hms_patients (uhid, full_name, phone, age, gender, blood_group, address)
     VALUES ('GH-2026-0001', 'Kamala Devi', '9876543210', 28, 'female', 'O+', 'Kadayanallur')
     ON CONFLICT (uhid) DO UPDATE SET full_name = EXCLUDED.full_name
     RETURNING id`
  );
  const patId = patRes.rows[0].id;

  const samples = [
    [
      "OBG-001",
      patId,
      "Kamala Devi",
      "9876543210",
      28,
      "female",
      "dr-baseera-banu",
      "Dr. Baseera Banu",
      "Obstetrics & Gynecology",
      "OP-1",
      "in_consultation",
      false,
      JSON.stringify({ bp: "118/76", pulse: "78", temp: "98.4°F", spo2: "99%", weight: "62 kg", lmp: "12 Jun" }),
    ],
    [
      "OBG-002",
      null,
      "Fathima Beevi",
      "9842100112",
      25,
      "female",
      "dr-baseera-banu",
      "Dr. Baseera Banu",
      "Obstetrics & Gynecology",
      "OP-1",
      "waiting",
      false,
      JSON.stringify({ bp: "112/72", pulse: "82", temp: "98.6°F", weight: "58 kg" }),
    ],
    [
      "GEN-001",
      null,
      "Mohamed Ali",
      "9789012345",
      44,
      "male",
      "dr-usman",
      "Dr. A. Usman",
      "General Medicine",
      "OP-2",
      "in_consultation",
      false,
      JSON.stringify({ bp: "136/86", pulse: "84", temp: "99.1°F", spo2: "98%", weight: "74 kg" }),
    ],
    [
      "GEN-002",
      null,
      "Lakshmi Narayanan",
      "9443123456",
      52,
      "female",
      "dr-usman",
      "Dr. A. Usman",
      "General Medicine",
      "OP-2",
      "waiting",
      false,
      JSON.stringify({}),
    ],
    [
      "CAR-001",
      null,
      "Subramanian R.",
      "9894554321",
      58,
      "male",
      "dr-packiya-selvam",
      "Dr. Packiya Selvam",
      "Cardiology",
      "OP-3",
      "in_consultation",
      false,
      JSON.stringify({ bp: "142/90", pulse: "76", spo2: "97%" }),
    ],
  ];

  for (const row of samples) {
    await pool.query(
      `INSERT INTO hms_opd_tokens
        (token_code, patient_id, patient_name, phone, age, gender, doctor_slug, doctor_name, department_name, room_label, queue_date, status, is_emergency, vitals_json, called_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15)`,
      [
        row[0],
        row[1],
        row[2],
        row[3],
        row[4],
        row[5],
        row[6],
        row[7],
        row[8],
        row[9],
        today,
        row[10],
        row[11],
        row[12],
        row[10] === "in_consultation" ? new Date().toISOString() : null,
      ]
    );
  }
}

export async function getTodayOpdTokens(doctorSlug?: string): Promise<HmsOpdToken[]> {
  await ensureHmsTables();
  const today = getTodayIstDate();
  const pool = getHmsPool();

  const res = doctorSlug
    ? await pool.query(
        "SELECT * FROM hms_opd_tokens WHERE queue_date = $1 AND doctor_slug = $2 ORDER BY is_emergency DESC, id ASC",
        [today, doctorSlug]
      )
    : await pool.query(
        "SELECT * FROM hms_opd_tokens WHERE queue_date = $1 ORDER BY is_emergency DESC, id ASC",
        [today]
      );

  return res.rows.map((r) => mapTokenRow(r as Record<string, unknown>));
}

export async function lookupPatientForOpd(query: string): Promise<{
  found: boolean;
  patient?: {
    id: number;
    uhid: string;
    fullName: string;
    phone: string;
    age: number | null;
    gender: string | null;
  };
}> {
  const clean = query.trim();
  if (!clean) return { found: false };
  await ensureHmsTables();
  const pool = getHmsPool();
  const digits = clean.replace(/\D/g, "").slice(-10);

  const res = digits.length >= 6
    ? await pool.query(
        `SELECT id, uhid, full_name, phone, age, gender
         FROM hms_patients
         WHERE UPPER(uhid) = UPPER($1)
            OR RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $2
         ORDER BY id DESC LIMIT 1`,
        [clean, digits]
      )
    : await pool.query(
        `SELECT id, uhid, full_name, phone, age, gender
         FROM hms_patients
         WHERE UPPER(uhid) = UPPER($1)
         ORDER BY id DESC LIMIT 1`,
        [clean]
      );

  if (res.rows.length === 0) return { found: false };
  const r = res.rows[0];
  return {
    found: true,
    patient: {
      id: Number(r.id),
      uhid: String(r.uhid),
      fullName: String(r.full_name),
      phone: String(r.phone),
      age: r.age !== null && r.age !== undefined ? Number(r.age) : null,
      gender: r.gender ? String(r.gender) : null,
    },
  };
}

export async function issueOpdToken(input: {
  patientId?: number;
  patientName: string;
  phone: string;
  age?: number;
  gender?: string;
  doctorSlug: string;
  roomLabel?: string;
  appointmentId?: number;
  isEmergency?: boolean;
}): Promise<{ success: boolean; token?: HmsOpdToken; message?: string }> {
  try {
    await ensureHmsTables();
    const pool = getHmsPool();
    const today = getTodayIstDate();

    // Auto-link existing UHID patient by phone, or register a new UHID if walk-in is new
    let resolvedPatientId: number | null = input.patientId || null;
    if (!resolvedPatientId) {
      const digits = input.phone.replace(/\D/g, "").slice(-10);
      if (digits.length >= 6) {
        const existing = await pool.query(
          `SELECT id FROM hms_patients
           WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
           ORDER BY id DESC LIMIT 1`,
          [digits]
        );
        if (existing.rows.length > 0) {
          resolvedPatientId = Number(existing.rows[0].id);
        }
      }
      if (!resolvedPatientId) {
        const year = new Date().getFullYear();
        const patCount = await pool.query("SELECT count(*)::int as c FROM hms_patients");
        const uhid = `GH-${year}-${String(patCount.rows[0].c + 1).padStart(4, "0")}`;
        const created = await pool.query(
          `INSERT INTO hms_patients (uhid, full_name, phone, age, gender)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (uhid) DO UPDATE SET full_name = EXCLUDED.full_name
           RETURNING id`,
          [
            uhid,
            input.patientName.trim(),
            input.phone.trim(),
            input.age || null,
            input.gender || null,
          ]
        );
        resolvedPatientId = Number(created.rows[0].id);
      }
    }

    const doc =
      INITIAL_DOCTORS.find((d) => d.slug === input.doctorSlug) ||
      INITIAL_DOCTORS[0];
    const prefix = input.isEmergency ? "EMG" : getDeptPrefix(doc.department);

    const countRes = await pool.query(
      "SELECT count(*)::int as c FROM hms_opd_tokens WHERE queue_date = $1 AND token_code LIKE $2",
      [today, `${prefix}-%`]
    );
    const nextNum = countRes.rows[0].c + 1;
    const tokenCode = `${prefix}-${String(nextNum).padStart(3, "0")}`;
    const room = input.roomLabel?.trim() || getDefaultRoom(doc.slug);

    const ins = await pool.query(
      `INSERT INTO hms_opd_tokens
        (token_code, patient_id, patient_name, phone, age, gender, doctor_slug, doctor_name, department_name, room_label, appointment_id, queue_date, status, is_emergency)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'waiting',$13)
       RETURNING *`,
      [
        tokenCode,
        resolvedPatientId,
        input.patientName.trim(),
        input.phone.trim(),
        input.age || null,
        input.gender || null,
        doc.slug,
        doc.name,
        doc.department,
        room,
        input.appointmentId || null,
        today,
        Boolean(input.isEmergency),
      ]
    );

    return {
      success: true,
      token: mapTokenRow(ins.rows[0] as Record<string, unknown>),
    };
  } catch (err) {
    console.error("issueOpdToken error:", err);
    return { success: false, message: "Could not generate OPD token." };
  }
}

export async function updateTokenStatus(
  tokenId: number,
  status: HmsOpdToken["status"]
): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `UPDATE hms_opd_tokens
     SET status = $1, called_at = COALESCE($2, called_at)
     WHERE id = $3`,
    [
      status,
      status === "in_consultation" ? new Date().toISOString() : null,
      tokenId,
    ]
  );
  return { success: true };
}

export async function callNextPatientForDoctor(
  doctorSlug: string
): Promise<{ success: boolean; called?: HmsOpdToken | null }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const today = getTodayIstDate();

  // Mark currently active consultation for this doctor as completed
  await pool.query(
    "UPDATE hms_opd_tokens SET status = 'completed' WHERE queue_date = $1 AND doctor_slug = $2 AND status = 'in_consultation'",
    [today, doctorSlug]
  );

  // Pick next waiting patient (emergency first, then FIFO)
  const nextRes = await pool.query(
    `SELECT id FROM hms_opd_tokens
     WHERE queue_date = $1 AND doctor_slug = $2 AND status = 'waiting'
     ORDER BY is_emergency DESC, id ASC LIMIT 1`,
    [today, doctorSlug]
  );

  if (nextRes.rows.length === 0) {
    return { success: true, called: null };
  }

  const upd = await pool.query(
    "UPDATE hms_opd_tokens SET status = 'in_consultation', called_at = NOW() WHERE id = $1 RETURNING *",
    [nextRes.rows[0].id]
  );

  return {
    success: true,
    called: mapTokenRow(upd.rows[0] as Record<string, unknown>),
  };
}

export async function saveTokenVitals(
  tokenId: number,
  vitals: HmsVitals
): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    "UPDATE hms_opd_tokens SET vitals_json = $1::jsonb WHERE id = $2",
    [JSON.stringify(vitals), tokenId]
  );
  return { success: true };
}

export async function saveDoctorConsultation(
  tokenId: number,
  data: {
    complaints: string;
    diagnosis: string;
    prescription: string;
    labOrders: string;
    followUpDate: string;
    markCompleted?: boolean;
  }
): Promise<{ success: boolean }> {
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `UPDATE hms_opd_tokens
     SET complaints = $1, diagnosis = $2, prescription = $3, lab_orders = $4, follow_up_date = $5,
         status = CASE WHEN $6 THEN 'completed' ELSE status END
     WHERE id = $7`,
    [
      data.complaints,
      data.diagnosis,
      data.prescription,
      data.labOrders,
      data.followUpDate,
      Boolean(data.markCompleted),
      tokenId,
    ]
  );

  // Auto-create pending Lab/Scan order in /hms/lab when doctor enters labOrders
  const cleanLab = data.labOrders.trim();
  if (cleanLab) {
    const tokRes = await pool.query(
      "SELECT patient_name, phone, doctor_name FROM hms_opd_tokens WHERE id = $1",
      [tokenId]
    );
    const tok = tokRes.rows[0];
    if (tok) {
      const existingLab = await pool.query(
        "SELECT id FROM hms_lab_reports WHERE phone = $1 AND test_name = $2 AND status = 'pending' LIMIT 1",
        [String(tok.phone), cleanLab]
      );
      if (existingLab.rows.length === 0) {
        const isScan = /scan|usg|ultrasound|x-?ray|echo|doppler|mri|ct/i.test(cleanLab);
        await pool.query(
          `INSERT INTO hms_lab_reports (patient_name, phone, test_name, category, ordered_by, status)
           VALUES ($1,$2,$3,$4,$5,'pending')`,
          [
            String(tok.patient_name),
            String(tok.phone),
            cleanLab,
            isScan ? "radiology" : "lab",
            String(tok.doctor_name),
          ]
        );
      }
    }
  }
  return { success: true };
}

export async function getUpcomingWebsiteAppointments(): Promise<
  Array<{
    id: number;
    patientName: string;
    phone: string;
    age: number | null;
    gender: string | null;
    doctorName: string;
    doctorSlug: string;
    departmentName: string;
    appointmentDate: string;
    timeSlot: string;
    status: string;
  }>
> {
  try {
    const pool = getHmsPool();
    const res = await pool.query(`
      SELECT a.id, a.patient_name, a.phone, a.age, a.gender, a.appointment_date, a.time_slot, a.status,
             d.name as doctor_name, d.slug as doctor_slug,
             dep.name as department_name
      FROM appointments a
      LEFT JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN departments dep ON a.department_id = dep.id
      WHERE a.status != 'cancelled'
      ORDER BY a.created_at DESC
      LIMIT 15
    `);

    return res.rows.map((r) => ({
      id: Number(r.id),
      patientName: String(r.patient_name || ""),
      phone: String(r.phone || ""),
      age: r.age ? Number(r.age) : null,
      gender: r.gender ? String(r.gender) : null,
      doctorName: r.doctor_name ? String(r.doctor_name) : "Dr. Baseera Banu",
      doctorSlug: r.doctor_slug ? String(r.doctor_slug) : "dr-baseera-banu",
      departmentName: r.department_name ? String(r.department_name) : "General Consultation",
      appointmentDate: r.appointment_date
        ? new Date(String(r.appointment_date)).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "—",
      timeSlot: String(r.time_slot || "—"),
      status: String(r.status || "pending"),
    }));
  } catch (err) {
    console.error("getUpcomingWebsiteAppointments error:", err);
    return [];
  }
}

export async function getPatientPastVisits(
  phone: string,
  excludeTokenId?: number
): Promise<
  Array<{
    id: number;
    queueDate: string;
    doctorName: string;
    diagnosis: string;
    prescription: string;
  }>
> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 6) return [];
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT id, queue_date, doctor_name, diagnosis, prescription
     FROM hms_opd_tokens
     WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
       AND id != $2
       AND (diagnosis != '' OR prescription != '')
     ORDER BY id DESC LIMIT 5`,
    [digits, excludeTokenId || 0]
  );
  return res.rows.map((r) => ({
    id: Number(r.id),
    queueDate: r.queue_date ? String(r.queue_date).slice(0, 10) : "",
    doctorName: String(r.doctor_name || ""),
    diagnosis: String(r.diagnosis || ""),
    prescription: String(r.prescription || ""),
  }));
}

export async function getPatientAllConsultations(phone: string): Promise<HmsOpdToken[]> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 6) return [];
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT * FROM hms_opd_tokens
     WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
     ORDER BY id DESC LIMIT 25`,
    [digits]
  );
  return res.rows.map((r) => mapTokenRow(r as Record<string, unknown>));
}

export async function getPatientNextWebsiteAppointment(phone: string): Promise<{
  doctor: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  status: string;
} | null> {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length < 6) return null;
  try {
    const pool = getHmsPool();
    const res = await pool.query(
      `SELECT a.appointment_date, a.time_slot, a.status,
              d.name AS doctor_name, dep.name AS department_name
       FROM appointments a
       LEFT JOIN doctors d ON a.doctor_id = d.id
       LEFT JOIN departments dep ON a.department_id = dep.id
       WHERE RIGHT(REGEXP_REPLACE(a.phone, '[^0-9]', '', 'g'), 10) = $1
         AND a.status != 'cancelled'
       ORDER BY a.appointment_date DESC, a.id DESC
       LIMIT 1`,
      [digits]
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      doctor: r.doctor_name ? String(r.doctor_name) : "Doctor",
      department: r.department_name ? String(r.department_name) : "Consultation",
      appointmentDate: r.appointment_date
        ? new Date(String(r.appointment_date)).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "—",
      timeSlot: String(r.time_slot || "—"),
      status: String(r.status || "pending"),
    };
  } catch {
    return null;
  }
}

export async function deleteOpdToken(
  tokenId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "front_office"].includes(session.role)) {
    return { success: false, error: "Unauthorized to delete OPD tokens." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_opd_tokens WHERE id = $1", [tokenId]);
  return { success: true };
}

export async function cancelWebsiteAppointment(
  appointmentId: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "front_office"].includes(session.role)) {
    return { success: false, error: "Unauthorized to cancel appointments." };
  }
  const pool = getHmsPool();
  await pool.query(
    "UPDATE appointments SET status = 'cancelled', updated_at = NOW() WHERE id = $1",
    [appointmentId]
  );
  return { success: true };
}
