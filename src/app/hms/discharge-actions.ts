"use server";

import {
  ensureHmsTables,
  getHmsPool,
  type HmsDischargeMed,
  type HmsDischargeSummary,
} from "@/lib/hms-db";
import { getHmsSession } from "@/lib/hms-auth";

function mapDischargeRow(r: Record<string, unknown>): HmsDischargeSummary {
  return {
    id: Number(r.id),
    summaryNo: String(r.summary_no),
    patientName: String(r.patient_name),
    phone: String(r.phone),
    uhid: String(r.uhid || ""),
    ageGender: String(r.age_gender || ""),
    wardBed: String(r.ward_bed || ""),
    admittingDoctor: String(r.admitting_doctor || ""),
    admissionDate: String(r.admission_date || ""),
    dischargeDate: String(r.discharge_date || ""),
    dischargeType: (String(r.discharge_type || "Recovered") as HmsDischargeSummary["dischargeType"]),
    chiefComplaints: String(r.chief_complaints || ""),
    finalDiagnosis: String(r.final_diagnosis || ""),
    proceduresOrDelivery: String(r.procedures_or_delivery || ""),
    hospitalCourse: String(r.hospital_course || ""),
    vitalsAtDischarge: String(r.vitals_at_discharge || ""),
    medications: Array.isArray(r.medications_json)
      ? (r.medications_json as HmsDischargeMed[])
      : [],
    adviceAndDiet: String(r.advice_and_diet || ""),
    warningSigns: String(r.warning_signs || ""),
    followUpDate: String(r.follow_up_date || ""),
    status: String(r.status || "draft") as "draft" | "finalized",
    finalizedBy: String(r.finalized_by || ""),
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  };
}

export async function getDischargeSummaries(opts?: {
  phoneFilter?: string;
  finalizedOnly?: boolean;
}): Promise<HmsDischargeSummary[]> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const cleanPhone = opts?.phoneFilter?.replace(/\D/g, "").slice(-10);

  if (cleanPhone && opts?.finalizedOnly) {
    const res = await pool.query(
      `SELECT * FROM hms_discharge_summaries
       WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
         AND status = 'finalized'
       ORDER BY id DESC LIMIT 20`,
      [cleanPhone]
    );
    return res.rows.map((r) => mapDischargeRow(r as Record<string, unknown>));
  }

  const res = cleanPhone
    ? await pool.query(
        `SELECT * FROM hms_discharge_summaries
         WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
         ORDER BY id DESC LIMIT 30`,
        [cleanPhone]
      )
    : await pool.query(
        "SELECT * FROM hms_discharge_summaries ORDER BY id DESC LIMIT 50"
      );

  return res.rows.map((r) => mapDischargeRow(r as Record<string, unknown>));
}

export async function getDischargePatientContext(query: string): Promise<{
  found: boolean;
  patientName?: string;
  phone?: string;
  uhid?: string;
  ageGender?: string;
  labNotes?: string;
  maternityNotes?: string;
}> {
  const clean = query.trim();
  if (!clean) return { found: false };
  await ensureHmsTables();
  const pool = getHmsPool();
  const digits = clean.replace(/\D/g, "").slice(-10);

  const patRes =
    digits.length >= 6
      ? await pool.query(
          `SELECT uhid, full_name, phone, age, gender FROM hms_patients
           WHERE UPPER(uhid) = UPPER($1)
              OR RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $2
           ORDER BY id DESC LIMIT 1`,
          [clean, digits]
        )
      : await pool.query(
          `SELECT uhid, full_name, phone, age, gender FROM hms_patients
           WHERE UPPER(uhid) = UPPER($1)
           ORDER BY id DESC LIMIT 1`,
          [clean]
        );

  const pat = patRes.rows[0];
  const phoneToSearch = pat
    ? String(pat.phone).replace(/\D/g, "").slice(-10)
    : digits;

  let labNotes = "";
  let maternityNotes = "";
  if (phoneToSearch.length >= 6) {
    const labRes = await pool.query(
      `SELECT test_name, result_summary FROM hms_lab_reports
       WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
         AND status = 'ready'
       ORDER BY id DESC LIMIT 5`,
      [phoneToSearch]
    );
    if (labRes.rows.length > 0) {
      labNotes = labRes.rows
        .map((l) => `${l.test_name}: ${l.result_summary}`)
        .join(" | ");
    }

    const matRes = await pool.query(
      `SELECT case_type, delivery_type, baby_gender, birth_weight, apgar, notes
       FROM hms_maternity_cases
       WHERE RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10) = $1
       ORDER BY id DESC LIMIT 1`,
      [phoneToSearch]
    );
    if (matRes.rows.length > 0) {
      const m = matRes.rows[0];
      maternityNotes =
        m.case_type === "delivery"
          ? `${m.delivery_type} · Baby ${m.baby_gender} (${m.birth_weight || "—"}, APGAR ${m.apgar || "—"})`
          : String(m.notes || "");
    }
  }

  if (!pat && !labNotes && !maternityNotes) {
    return { found: false };
  }

  return {
    found: true,
    patientName: pat ? String(pat.full_name) : undefined,
    phone: pat ? String(pat.phone) : undefined,
    uhid: pat ? String(pat.uhid) : undefined,
    ageGender: pat
      ? `${pat.age ? `${pat.age}y` : "—"} / ${pat.gender || "—"}`
      : undefined,
    labNotes,
    maternityNotes,
  };
}

export async function saveDischargeSummary(input: {
  id?: number;
  patientName: string;
  phone: string;
  uhid?: string;
  ageGender?: string;
  wardBed?: string;
  admittingDoctor: string;
  admissionDate?: string;
  dischargeDate?: string;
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
  finalize?: boolean;
}): Promise<{ success: boolean; id?: number; summaryNo?: string; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "doctor"].includes(session.role)) {
    return { success: false, error: "Only Doctor or Administrator can save discharge summaries." };
  }

  await ensureHmsTables();
  const pool = getHmsPool();
  const status = input.finalize ? "finalized" : "draft";
  const finalizedBy = input.finalize ? session.name : "";

  if (input.id) {
    await pool.query(
      `UPDATE hms_discharge_summaries
       SET patient_name = $1,
           phone = $2,
           uhid = $3,
           age_gender = $4,
           ward_bed = $5,
           admitting_doctor = $6,
           admission_date = $7,
           discharge_date = $8,
           discharge_type = $9,
           chief_complaints = $10,
           final_diagnosis = $11,
           procedures_or_delivery = $12,
           hospital_course = $13,
           vitals_at_discharge = $14,
           medications_json = $15::jsonb,
           advice_and_diet = $16,
           warning_signs = $17,
           follow_up_date = $18,
           status = $19,
           finalized_by = $20
       WHERE id = $21`,
      [
        input.patientName.trim(),
        input.phone.trim(),
        input.uhid || "",
        input.ageGender || "",
        input.wardBed || "",
        input.admittingDoctor,
        input.admissionDate || "",
        input.dischargeDate || "",
        input.dischargeType,
        input.chiefComplaints,
        input.finalDiagnosis,
        input.proceduresOrDelivery,
        input.hospitalCourse,
        input.vitalsAtDischarge,
        JSON.stringify(input.medications || []),
        input.adviceAndDiet,
        input.warningSigns,
        input.followUpDate,
        status,
        finalizedBy,
        input.id,
      ]
    );
    return { success: true, id: input.id };
  }

  const countRes = await pool.query(
    "SELECT count(*)::int as c FROM hms_discharge_summaries"
  );
  const year = new Date().getFullYear();
  const summaryNo = `DS-${year}-${String(countRes.rows[0].c + 1).padStart(4, "0")}`;

  const ins = await pool.query(
    `INSERT INTO hms_discharge_summaries
      (summary_no, patient_name, phone, uhid, age_gender, ward_bed, admitting_doctor, admission_date, discharge_date, discharge_type, chief_complaints, final_diagnosis, procedures_or_delivery, hospital_course, vitals_at_discharge, medications_json, advice_and_diet, warning_signs, follow_up_date, status, finalized_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17,$18,$19,$20,$21)
     RETURNING id`,
    [
      summaryNo,
      input.patientName.trim(),
      input.phone.trim(),
      input.uhid || "",
      input.ageGender || "",
      input.wardBed || "",
      input.admittingDoctor,
      input.admissionDate || "",
      input.dischargeDate || "",
      input.dischargeType,
      input.chiefComplaints,
      input.finalDiagnosis,
      input.proceduresOrDelivery,
      input.hospitalCourse,
      input.vitalsAtDischarge,
      JSON.stringify(input.medications || []),
      input.adviceAndDiet,
      input.warningSigns,
      input.followUpDate,
      status,
      finalizedBy,
    ]
  );

  return {
    success: true,
    id: Number(ins.rows[0].id),
    summaryNo,
  };
}

export async function deleteDischargeSummary(
  id: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || !["admin", "doctor"].includes(session.role)) {
    return { success: false, error: "Unauthorized to delete discharge summaries." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  if (session.role === "doctor") {
    const existing = await pool.query(
      "SELECT status FROM hms_discharge_summaries WHERE id = $1",
      [id]
    );
    if (existing.rows[0]?.status === "finalized") {
      return { success: false, error: "Only Administrator can delete a finalized summary." };
    }
  }
  await pool.query("DELETE FROM hms_discharge_summaries WHERE id = $1", [id]);
  return { success: true };
}
