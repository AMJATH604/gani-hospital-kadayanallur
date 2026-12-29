"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Printer,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  Sparkles,
  Save,
} from "lucide-react";
import type { HmsDischargeMed, HmsDischargeSummary } from "@/lib/hms-db";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { INITIAL_DOCTORS } from "@/lib/constants";

interface PrefillProps {
  patientName?: string;
  phone?: string;
  wardBed?: string;
  admittingDoctor?: string;
  admissionDate?: string;
}

interface Props {
  initialSummaries: HmsDischargeSummary[];
  canEdit: boolean;
  isAdmin: boolean;
  prefill?: PrefillProps;
}

const TEMPLATES: Array<{
  label: string;
  finalDiagnosis: string;
  proceduresOrDelivery: string;
  hospitalCourse: string;
  adviceAndDiet: string;
  warningSigns: string;
  meds: HmsDischargeMed[];
}> = [
  {
    label: "Normal Delivery (Postnatal)",
    finalDiagnosis: "P1L1 Postnatal Day 2 — Normal Vaginal Delivery",
    proceduresOrDelivery: "Full-term Normal Vaginal Delivery with episiotomy; Baby cried immediately after birth.",
    hospitalCourse: "Mother and newborn remained stable throughout hospital stay. Lochia normal, episiotomy wound healthy, breastfeeding initiated.",
    adviceAndDiet: "High-protein nutritious diet, plenty of oral fluids, sitz bath twice daily, exclusive breastfeeding on demand.",
    warningSigns: "Heavy vaginal bleeding, high fever, foul-smelling discharge, severe abdominal pain, or baby refusing feeds.",
    meds: [
      { medicine: "Tab. Iron + Folic Acid", dosage: "1 Tab", timing: "0-1-0", days: "30 days" },
      { medicine: "Tab. Calcium + Vit D3", dosage: "500 mg", timing: "1-0-1", days: "30 days" },
      { medicine: "Tab. Paracetamol 500mg", dosage: "1 Tab", timing: "SOS (Pain)", days: "5 days" },
    ],
  },
  {
    label: "LSCS / C-Section Post-Op",
    finalDiagnosis: "Post-LSCS Day 4 — Healthy Mother & Baby",
    proceduresOrDelivery: "Lower Segment Caesarean Section (LSCS) under spinal anesthesia.",
    hospitalCourse: "Post-op recovery uneventful. IV antibiotics & fluids given, oral diet resumed, surgical dressing dry and clean.",
    adviceAndDiet: "Keep surgical incision clean & dry, avoid heavy lifting for 6 weeks, soft nutritious diet, suture removal on follow-up.",
    warningSigns: "Wound redness/oozing, fever > 100°F, severe abdominal pain, breathlessness, or leg swelling.",
    meds: [
      { medicine: "Tab. Cefixime 200mg", dosage: "1 Tab", timing: "1-0-1", days: "5 days" },
      { medicine: "Tab. Aceclofenac + Paracetamol", dosage: "1 Tab", timing: "1-0-1", days: "5 days" },
      { medicine: "Tab. Iron + Calcium", dosage: "1 Tab", timing: "0-1-0", days: "30 days" },
    ],
  },
  {
    label: "NICU / Pediatric",
    finalDiagnosis: "Neonatal Observation / Pediatric Recovery — Stable at Discharge",
    proceduresOrDelivery: "Phototherapy / IV Hydration & Monitoring",
    hospitalCourse: "Baby/child responded well to treatment, feeding actively, maintaining normal temperature and SpO2 in room air.",
    adviceAndDiet: "Continue exclusive breastfeeding / age-appropriate diet, keep baby warm, attend immunization clinic on schedule.",
    warningSigns: "Lethargy, poor feeding, fast breathing, persistent vomiting, high fever, or yellowish discoloration.",
    meds: [
      { medicine: "Vit D3 Drops (400 IU)", dosage: "1 ml", timing: "1-0-0", days: "30 days" },
    ],
  },
  {
    label: "General Medicine / Fever",
    finalDiagnosis: "Acute Febrile Illness / Viral Fever — Recovered",
    proceduresOrDelivery: "Conservative Medical Management & IV Hydration",
    hospitalCourse: "Admitted with fever and weakness. Treated with antipyretics, IV fluids, and supportive care. Afebrile for 24+ hours prior to discharge.",
    adviceAndDiet: "Adequate rest, 2.5–3L oral fluids daily, light home-cooked diet.",
    warningSigns: "Recurrent high fever, persistent vomiting, dizziness, chest pain, or breathlessness.",
    meds: [
      { medicine: "Tab. Paracetamol 650mg", dosage: "1 Tab", timing: "SOS (Fever)", days: "5 days" },
      { medicine: "Cap. Pantoprazole 40mg", dosage: "1 Cap", timing: "1-0-0 (BF)", days: "5 days" },
    ],
  },
];

export default function DischargeClient({
  initialSummaries,
  canEdit,
  isAdmin,
  prefill,
}: Props) {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  const [summaries, setSummaries] = useState<HmsDischargeSummary[]>(initialSummaries);
  const [selectedPrint, setSelectedPrint] = useState<HmsDischargeSummary | null>(
    initialSummaries[0] || null
  );
  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [lookupQuery, setLookupQuery] = useState("");

  // Form fields
  const [patientName, setPatientName] = useState(prefill?.patientName || "");
  const [phone, setPhone] = useState(prefill?.phone || "");
  const [uhid, setUhid] = useState("");
  const [ageGender, setAgeGender] = useState("");
  const [wardBed, setWardBed] = useState(prefill?.wardBed || "");
  const [admittingDoctor, setAdmittingDoctor] = useState<string>(
    prefill?.admittingDoctor || INITIAL_DOCTORS[0]?.name || "Dr. Baseera Banu"
  );
  const [admissionDate, setAdmissionDate] = useState(prefill?.admissionDate || today);
  const [dischargeDate, setDischargeDate] = useState(today);
  const [dischargeType, setDischargeType] = useState<"Recovered" | "Referred" | "LAMA">("Recovered");
  const [chiefComplaints, setChiefComplaints] = useState("");
  const [finalDiagnosis, setFinalDiagnosis] = useState("");
  const [proceduresOrDelivery, setProceduresOrDelivery] = useState("");
  const [hospitalCourse, setHospitalCourse] = useState("");
  const [vitalsAtDischarge, setVitalsAtDischarge] = useState("BP: 120/80 mmHg · Pulse: 78/min · SpO2: 99% · Afebrile");
  const [medications, setMedications] = useState<HmsDischargeMed[]>([
    { medicine: "", dosage: "", timing: "1-0-1", days: "5 days" },
  ]);
  const [adviceAndDiet, setAdviceAndDiet] = useState("");
  const [warningSigns, setWarningSigns] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");

  async function reloadList() {
    const { getDischargeSummaries } = await import("@/app/hms/discharge-actions");
    const fresh = await getDischargeSummaries();
    setSummaries(fresh);
    if (fresh[0]) setSelectedPrint(fresh[0]);
    router.refresh();
  }

  async function handleAutoPull() {
    if (!lookupQuery.trim()) return;
    setNotice(null);
    const { getDischargePatientContext } = await import("@/app/hms/discharge-actions");
    const ctx = await getDischargePatientContext(lookupQuery);
    if (!ctx.found) {
      setNotice("No UHID / lab / maternity record found for that query.");
      return;
    }
    if (ctx.patientName) setPatientName(ctx.patientName);
    if (ctx.phone) setPhone(ctx.phone);
    if (ctx.uhid) setUhid(ctx.uhid);
    if (ctx.ageGender) setAgeGender(ctx.ageGender);
    if (ctx.maternityNotes && !proceduresOrDelivery) {
      setProceduresOrDelivery(ctx.maternityNotes);
    }
    if (ctx.labNotes) {
      setHospitalCourse((prev) =>
        prev ? `${prev}\nInvestigations: ${ctx.labNotes}` : `Investigations: ${ctx.labNotes}`
      );
    }
    setNotice(`Pulled live hospital records for ${ctx.patientName || lookupQuery}.`);
  }

  function applyTemplate(t: (typeof TEMPLATES)[number]) {
    setFinalDiagnosis(t.finalDiagnosis);
    setProceduresOrDelivery(t.proceduresOrDelivery);
    setHospitalCourse(t.hospitalCourse);
    setAdviceAndDiet(t.adviceAndDiet);
    setWarningSigns(t.warningSigns);
    setMedications(t.meds);
    setNotice(`Applied "${t.label}" clinical template.`);
  }

  function loadForEdit(s: HmsDischargeSummary) {
    setEditingId(s.id);
    setPatientName(s.patientName);
    setPhone(s.phone);
    setUhid(s.uhid);
    setAgeGender(s.ageGender);
    setWardBed(s.wardBed);
    setAdmittingDoctor(s.admittingDoctor);
    setAdmissionDate(s.admissionDate);
    setDischargeDate(s.dischargeDate);
    setDischargeType(s.dischargeType);
    setChiefComplaints(s.chiefComplaints);
    setFinalDiagnosis(s.finalDiagnosis);
    setProceduresOrDelivery(s.proceduresOrDelivery);
    setHospitalCourse(s.hospitalCourse);
    setVitalsAtDischarge(s.vitalsAtDischarge);
    setMedications(s.medications.length > 0 ? s.medications : [{ medicine: "", dosage: "", timing: "", days: "" }]);
    setAdviceAndDiet(s.adviceAndDiet);
    setWarningSigns(s.warningSigns);
    setFollowUpDate(s.followUpDate);
    setSelectedPrint(s);
    setNotice(`Loaded ${s.summaryNo} for editing.`);
  }

  async function handleSave(finalize: boolean) {
    if (!patientName.trim() || !phone.trim()) {
      setNotice("Patient Name and Phone are required.");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const { saveDischargeSummary } = await import("@/app/hms/discharge-actions");
      const cleanMeds = medications.filter((m) => m.medicine.trim() !== "");
      const res = await saveDischargeSummary({
        id: editingId,
        patientName,
        phone,
        uhid,
        ageGender,
        wardBed,
        admittingDoctor,
        admissionDate,
        dischargeDate,
        dischargeType,
        chiefComplaints,
        finalDiagnosis,
        proceduresOrDelivery,
        hospitalCourse,
        vitalsAtDischarge,
        medications: cleanMeds,
        adviceAndDiet,
        warningSigns,
        followUpDate,
        finalize,
      });
      if (!res.success) {
        setNotice(res.error || "Could not save discharge summary.");
        return;
      }
      setEditingId(undefined);
      setNotice(
        finalize
          ? `Finalized & signed Discharge Summary ${res.summaryNo || ""}! Synced to Patient Portal.`
          : `Saved draft Discharge Summary ${res.summaryNo || ""}.`
      );
      await reloadList();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(s: HmsDischargeSummary) {
    if (!window.confirm(`Delete Discharge Summary ${s.summaryNo} (${s.patientName})?`)) return;
    setBusy(true);
    try {
      const { deleteDischargeSummary } = await import("@/app/hms/discharge-actions");
      const res = await deleteDischargeSummary(s.id);
      if (!res.success) {
        setNotice(res.error || "Could not delete summary.");
        return;
      }
      setNotice(`Deleted ${s.summaryNo}.`);
      await reloadList();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#102654]">
            Discharge Summary &amp; A4 Print
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Prepare IPD/Maternity discharge summaries, sync finalized copies to Patient Portal, and print on hospital letterhead.
          </p>
        </div>
        {selectedPrint && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B7B] hover:bg-[#102654] text-white text-xs sm:text-sm font-semibold"
          >
            <Printer className="w-4 h-4" /> Print Selected Summary
          </button>
        )}
      </div>

      {notice && (
        <div className="print:hidden rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Editor (Doctors & Admin) */}
      {canEdit && (
        <div className="print:hidden bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="font-heading font-semibold text-sm text-[#102654] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#E04F5F]" />
              {editingId ? "Edit Discharge Summary" : "Create Discharge Summary"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#E04F5F]" /> 1-Click Templates:
              </span>
              {TEMPLATES.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => applyTemplate(t)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#1B3B7B] hover:text-white text-slate-700 text-[11px] font-semibold transition-colors"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Auto-pull patient context */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Lookup UHID or Phone to auto-pull patient, lab & maternity records..."
              className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
            />
            <button
              type="button"
              onClick={handleAutoPull}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] text-white text-xs font-semibold"
            >
              <Search className="w-3.5 h-3.5" /> Auto-Pull Context
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Patient Name *"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="tel"
              placeholder="Phone *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              placeholder="UHID (optional)"
              value={uhid}
              onChange={(e) => setUhid(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              placeholder="Age / Gender (e.g. 26y / Female)"
              value={ageGender}
              onChange={(e) => setAgeGender(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              placeholder="Ward / Bed (e.g. AC-01)"
              value={wardBed}
              onChange={(e) => setWardBed(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <select
              value={admittingDoctor}
              onChange={(e) => setAdmittingDoctor(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {INITIAL_DOCTORS.map((d) => (
                <option key={d.slug} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={admissionDate}
              onChange={(e) => setAdmissionDate(e.target.value)}
              title="Admission Date"
              className="w-full min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="date"
              value={dischargeDate}
              onChange={(e) => setDischargeDate(e.target.value)}
              title="Discharge Date"
              className="w-full min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Chief Complaints at Admission"
              value={chiefComplaints}
              onChange={(e) => setChiefComplaints(e.target.value)}
              className="w-full min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <input
              type="text"
              placeholder="Final Diagnosis"
              value={finalDiagnosis}
              onChange={(e) => setFinalDiagnosis(e.target.value)}
              className="w-full min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <select
              value={dischargeType}
              onChange={(e) => setDischargeType(e.target.value as "Recovered" | "Referred" | "LAMA")}
              className="w-full min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="Recovered">Outcome: Recovered</option>
              <option value="Referred">Outcome: Referred</option>
              <option value="LAMA">Outcome: LAMA</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              rows={2}
              placeholder="Procedures / Delivery / Surgery Details"
              value={proceduresOrDelivery}
              onChange={(e) => setProceduresOrDelivery(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <textarea
              rows={2}
              placeholder="Hospital Course & Investigations"
              value={hospitalCourse}
              onChange={(e) => setHospitalCourse(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <input
            type="text"
            placeholder="Condition & Vitals at Discharge"
            value={vitalsAtDischarge}
            onChange={(e) => setVitalsAtDischarge(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />

          {/* Discharge Medications Builder */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Discharge Medications
              </span>
              <button
                type="button"
                onClick={() =>
                  setMedications((prev) => [
                    ...prev,
                    { medicine: "", dosage: "", timing: "1-0-1", days: "5 days" },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B7B] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add Medicine
              </button>
            </div>
            {medications.map((m, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder="Medicine Name"
                  value={m.medicine}
                  onChange={(e) =>
                    setMedications((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, medicine: e.target.value } : row))
                    )
                  }
                  className="sm:col-span-5 px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Dosage (e.g. 1 Tab)"
                  value={m.dosage}
                  onChange={(e) =>
                    setMedications((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, dosage: e.target.value } : row))
                    )
                  }
                  className="sm:col-span-2 px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Timing (1-0-1)"
                  value={m.timing}
                  onChange={(e) =>
                    setMedications((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, timing: e.target.value } : row))
                    )
                  }
                  className="sm:col-span-2 px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Days"
                  value={m.days}
                  onChange={(e) =>
                    setMedications((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, days: e.target.value } : row))
                    )
                  }
                  className="sm:col-span-2 px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setMedications((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-50 text-[#E04F5F]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <textarea
              rows={2}
              placeholder="Diet & Home Care Advice"
              value={adviceAndDiet}
              onChange={(e) => setAdviceAndDiet(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <textarea
              rows={2}
              placeholder="Emergency Warning Signs (When to return)"
              value={warningSigns}
              onChange={(e) => setWarningSigns(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
            />
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Follow-Up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Save className="w-3.5 h-3.5" /> Save Draft
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Finalize &amp; Sign
            </button>
          </div>
        </div>
      )}

      {/* List + Printable A4 Letterhead */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved List */}
        <div className="lg:col-span-4 print:hidden bg-white rounded-2xl border border-slate-200 overflow-hidden h-fit">
          <div className="px-4 py-3 border-b border-slate-100 font-heading font-semibold text-sm text-[#102654]">
            Discharge Summaries ({summaries.length})
          </div>
          <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
            {summaries.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">
                No discharge summaries yet.
              </p>
            ) : (
              summaries.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedPrint(s)}
                  className={`p-3.5 cursor-pointer hover:bg-slate-50 transition-colors ${
                    selectedPrint?.id === s.id ? "bg-blue-50/60" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1B3B7B]">
                      {s.summaryNo}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        s.status === "finalized"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {s.patientName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {s.wardBed || "IPD"} · {s.admittingDoctor} · {s.dischargeDate}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    {canEdit && (s.status === "draft" || isAdmin) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadForEdit(s);
                        }}
                        className="text-[11px] font-semibold text-[#1B3B7B] hover:underline"
                      >
                        Edit
                      </button>
                    )}
                    {canEdit && (s.status === "draft" || isAdmin) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(s);
                        }}
                        className="text-[11px] font-semibold text-[#E04F5F] hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Printable A4 Letterhead */}
        <div className="lg:col-span-8 print:col-span-12">
          {selectedPrint ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 print:border-0 print:p-0 text-slate-900 font-sans">
              <div className="border-b-2 border-[#1B3B7B] pb-4 flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <HospitalLogo className="w-12 h-12 shrink-0" />
                  <div>
                    <h2 className="font-sans text-xl font-bold tracking-tight text-[#1B3B7B]">
                      GANI HOSPITAL — DISCHARGE SUMMARY
                    </h2>
                    <p className="text-xs font-semibold text-slate-700">
                      Maternity, Child Care &amp; Multi-Specialty Hospital · 24/7 Emergency
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 / 9787381234 · Ph: 04633 - 299300
                    </p>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <p className="font-mono font-bold text-[#102654]">
                    {selectedPrint.summaryNo}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 uppercase">
                    {selectedPrint.dischargeType} · {selectedPrint.status}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div><strong>Patient:</strong> {selectedPrint.patientName}</div>
                <div><strong>Phone:</strong> {selectedPrint.phone}</div>
                <div><strong>UHID:</strong> {selectedPrint.uhid || "—"}</div>
                <div><strong>Age/Gender:</strong> {selectedPrint.ageGender || "—"}</div>
                <div><strong>Ward/Bed:</strong> {selectedPrint.wardBed || "—"}</div>
                <div><strong>Doctor:</strong> {selectedPrint.admittingDoctor}</div>
                <div><strong>Admitted:</strong> {selectedPrint.admissionDate || "—"}</div>
                <div><strong>Discharged:</strong> {selectedPrint.dischargeDate || "—"}</div>
                <div><strong>Follow-Up:</strong> {selectedPrint.followUpDate || "—"}</div>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-slate-800">
                {selectedPrint.chiefComplaints && (
                  <p><strong>Chief Complaints:</strong> {selectedPrint.chiefComplaints}</p>
                )}
                {selectedPrint.finalDiagnosis && (
                  <p><strong>Final Diagnosis:</strong> {selectedPrint.finalDiagnosis}</p>
                )}
                {selectedPrint.proceduresOrDelivery && (
                  <p><strong>Procedures / Delivery:</strong> {selectedPrint.proceduresOrDelivery}</p>
                )}
                {selectedPrint.hospitalCourse && (
                  <p className="whitespace-pre-wrap"><strong>Hospital Course:</strong> {selectedPrint.hospitalCourse}</p>
                )}
                {selectedPrint.vitalsAtDischarge && (
                  <p><strong>Condition at Discharge:</strong> {selectedPrint.vitalsAtDischarge}</p>
                )}
              </div>

              {selectedPrint.medications.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#102654] mb-2">
                    Discharge Medications
                  </p>
                  <table className="w-full text-sm border border-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="py-2 px-3 text-left border-b">Medicine</th>
                        <th className="py-2 px-3 text-left border-b">Dosage</th>
                        <th className="py-2 px-3 text-left border-b">Timing</th>
                        <th className="py-2 px-3 text-left border-b">Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedPrint.medications.map((m, i) => (
                        <tr key={i} className="border-b last:border-0">
                          <td className="py-1.5 px-3 font-medium">{m.medicine}</td>
                          <td className="py-1.5 px-3">{m.dosage}</td>
                          <td className="py-1.5 px-3">{m.timing}</td>
                          <td className="py-1.5 px-3">{m.days}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="space-y-2 text-sm leading-relaxed text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-200">
                {selectedPrint.adviceAndDiet && (
                  <p><strong>Advice &amp; Diet:</strong> {selectedPrint.adviceAndDiet}</p>
                )}
                {selectedPrint.warningSigns && (
                  <p className="text-[#E04F5F]"><strong>Emergency Warning Signs:</strong> {selectedPrint.warningSigns}</p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-8 text-center text-xs text-slate-600">
                <div className="border-t border-slate-300 pt-2">
                  <p className="font-semibold">{selectedPrint.finalizedBy || selectedPrint.admittingDoctor}</p>
                  <p>Treating Doctor</p>
                </div>
                <div className="border-t border-slate-300 pt-2">
                  <p className="font-semibold">Duty Nursing Officer</p>
                  <p>Ward Verification</p>
                </div>
                <div className="border-t border-slate-300 pt-2">
                  <p className="font-semibold">Patient / Attendant</p>
                  <p>Acknowledgment</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
              Select or create a Discharge Summary to preview &amp; print.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
