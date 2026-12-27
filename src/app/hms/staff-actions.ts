"use server";

import { cookies } from "next/headers";
import {
  ensureHmsTables,
  getHmsPool,
  type HmsStaffMember,
} from "@/lib/hms-db";
import {
  getHmsSession,
  hashHmsPassword,
  HMS_COOKIE_NAME,
  signHmsSession,
  verifyHmsPassword,
} from "@/lib/hms-auth";
import { getHmsHomePath, type HmsRole, type HmsSessionUser } from "@/lib/hms-roles";

async function ensureDefaultStaffSeeded(): Promise<void> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const countRes = await pool.query("SELECT count(*)::int as c FROM hms_staff");
  if (countRes.rows[0].c > 0) return;

  const defaults: Array<{
    fullName: string;
    loginId: string;
    password: string;
    role: HmsStaffMember["role"];
    subtitle: string;
    doctorSlug: string;
  }> = [
    {
      fullName: "Dr. A. Usman",
      loginId: "usman",
      password: "Gani@2026",
      role: "admin",
      subtitle: "Medical Director · Administrator",
      doctorSlug: "dr-usman",
    },
    {
      fullName: "Dr. Baseera Banu",
      loginId: "baseera",
      password: "Gani@2026",
      role: "doctor",
      subtitle: "OB-GYN · Room OP-1",
      doctorSlug: "dr-baseera-banu",
    },
    {
      fullName: "Ayesha S.",
      loginId: "frontoffice",
      password: "1234",
      role: "front_office",
      subtitle: "Front Office & Reception",
      doctorSlug: "",
    },
    {
      fullName: "Sister Kavitha",
      loginId: "nurse",
      password: "1234",
      role: "nurse",
      subtitle: "Nursing & Vitals Station",
      doctorSlug: "",
    },
    {
      fullName: "Muthu K.",
      loginId: "lab",
      password: "1234",
      role: "lab",
      subtitle: "Laboratory & Radiology",
      doctorSlug: "",
    },
    {
      fullName: "Karthik R.",
      loginId: "pharmacy",
      password: "1234",
      role: "pharmacist",
      subtitle: "Hospital Pharmacy",
      doctorSlug: "",
    },
    {
      fullName: "Priya M.",
      loginId: "billing",
      password: "1234",
      role: "billing",
      subtitle: "Billing & Accounts",
      doctorSlug: "",
    },
  ];

  for (const s of defaults) {
    await pool.query(
      `INSERT INTO hms_staff (full_name, login_id, password_hash, role, subtitle, doctor_slug, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)
       ON CONFLICT (login_id) DO NOTHING`,
      [
        s.fullName,
        s.loginId,
        hashHmsPassword(s.password),
        s.role,
        s.subtitle,
        s.doctorSlug,
      ]
    );
  }
}

export async function loginHmsWithCredentials(
  loginId: string,
  password: string,
  expectedRole?: HmsStaffMember["role"]
): Promise<{ success: boolean; redirectTo?: string; error?: string }> {
  const cleanId = loginId.trim().toLowerCase();
  if (!cleanId || !password) {
    return { success: false, error: "Please enter both Staff ID and Password / PIN." };
  }

  await ensureDefaultStaffSeeded();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT id, full_name, login_id, password_hash, role, subtitle, doctor_slug, is_active
     FROM hms_staff
     WHERE LOWER(login_id) = $1
     LIMIT 1`,
    [cleanId]
  );

  if (res.rows.length === 0) {
    return { success: false, error: "Invalid Staff ID or Password." };
  }

  const row = res.rows[0];
  if (!row.is_active) {
    return {
      success: false,
      error: "This staff account has been deactivated by Management.",
    };
  }

  const valid = verifyHmsPassword(password, String(row.password_hash));
  if (!valid) {
    return { success: false, error: "Invalid Staff ID or Password." };
  }

  const role = String(row.role) as HmsRole;
  if (expectedRole && role !== expectedRole) {
    return {
      success: false,
      error: `This Staff ID is assigned to "${role.replace("_", " ")}", not "${expectedRole.replace("_", " ")}".`,
    };
  }
  const user: HmsSessionUser = {
    staffId: Number(row.id),
    role,
    name: String(row.full_name),
    subtitle: String(row.subtitle || role),
    doctorSlug: row.doctor_slug ? String(row.doctor_slug) : undefined,
  };

  const store = await cookies();
  store.set(HMS_COOKIE_NAME, signHmsSession(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { success: true, redirectTo: getHmsHomePath(role) };
}

async function requireAdmin() {
  const session = await getHmsSession();
  if (!session || session.role !== "admin") {
    throw new Error("Unauthorized: Administrator access required.");
  }
  return session;
}

export async function getHmsStaffList(): Promise<HmsStaffMember[]> {
  await requireAdmin();
  await ensureDefaultStaffSeeded();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT id, full_name, login_id, role, subtitle, doctor_slug, is_active, created_at
     FROM hms_staff
     ORDER BY is_active DESC, id ASC`
  );
  return res.rows.map((r) => ({
    id: Number(r.id),
    fullName: String(r.full_name),
    loginId: String(r.login_id),
    role: String(r.role) as HmsStaffMember["role"],
    subtitle: String(r.subtitle || ""),
    doctorSlug: String(r.doctor_slug || ""),
    isActive: Boolean(r.is_active),
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  }));
}

export async function createHmsStaff(input: {
  fullName: string;
  loginId: string;
  password: string;
  role: HmsStaffMember["role"];
  subtitle?: string;
  doctorSlug?: string;
}): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  await ensureDefaultStaffSeeded();

  const cleanId = input.loginId.trim().toLowerCase().replace(/\s+/g, "");
  if (!input.fullName.trim() || !cleanId || input.password.length < 4) {
    return {
      success: false,
      error: "Name, Login ID, and at least a 4-character Password/PIN are required.",
    };
  }

  const pool = getHmsPool();
  try {
    await pool.query(
      `INSERT INTO hms_staff (full_name, login_id, password_hash, role, subtitle, doctor_slug, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
      [
        input.fullName.trim(),
        cleanId,
        hashHmsPassword(input.password),
        input.role,
        input.subtitle?.trim() || input.role.replace("_", " ").toUpperCase(),
        input.role === "doctor" ? input.doctorSlug || "" : "",
      ]
    );
    return { success: true };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "23505") {
      return { success: false, error: `Login ID "${cleanId}" already exists.` };
    }
    return { success: false, error: "Could not create staff account." };
  }
}

export async function toggleHmsStaffActive(
  staffId: number,
  isActive: boolean
): Promise<{ success: boolean; error?: string }> {
  const admin = await requireAdmin();
  if (admin.staffId === staffId && !isActive) {
    return { success: false, error: "You cannot deactivate your own active session." };
  }
  const pool = getHmsPool();
  await pool.query("UPDATE hms_staff SET is_active = $1 WHERE id = $2", [
    isActive,
    staffId,
  ]);
  return { success: true };
}

export async function resetHmsStaffPassword(
  staffId: number,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();
  if (newPassword.length < 4) {
    return { success: false, error: "Password / PIN must be at least 4 characters." };
  }
  const pool = getHmsPool();
  await pool.query("UPDATE hms_staff SET password_hash = $1 WHERE id = $2", [
    hashHmsPassword(newPassword),
    staffId,
  ]);
  return { success: true };
}
