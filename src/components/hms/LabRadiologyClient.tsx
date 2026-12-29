"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  Scan,
  Plus,
  CheckCircle2,
  Clock,
  Search,
  Send,
  Trash2,
  Receipt,
  Printer,
  FileEdit,
  Sparkles,
  X,
  Upload,
  ExternalLink,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import type { HmsLabReport } from "@/lib/hms-db";
import { INITIAL_DOCTORS } from "@/lib/constants";

interface Props {
  initialReports: HmsLabReport[];
}

interface LabParamRow {
  parameter: string;
  value: string;
  unit: string;
  refRange: string;
  flag: "Normal" | "High" | "Low";
}

const LAB_TEMPLATES: Record<string, LabParamRow[]> = {
  CBC: [
    { parameter: "Hemoglobin (Hb)", value: "", unit: "g/dL", refRange: "12.0 - 15.5", flag: "Normal" },
    { parameter: "Total WBC Count", value: "", unit: "/cumm", refRange: "4,000 - 11,000", flag: "Normal" },
    { parameter: "Platelet Count", value: "", unit: "lakhs/cumm", refRange: "1.5 - 4.5", flag: "Normal" },
    { parameter: "RBC Count", value: "", unit: "mill/cumm", refRange: "4.0 - 5.5", flag: "Normal" },
  ],
  "Blood Sugar": [
    { parameter: "Fasting Blood Sugar (FBS)", value: "", unit: "mg/dL", refRange: "70 - 100", flag: "Normal" },
    { parameter: "Post-Prandial (PPBS)", value: "", unit: "mg/dL", refRange: "70 - 140", flag: "Normal" },
    { parameter: "HbA1c", value: "", unit: "%", refRange: "4.0 - 5.6", flag: "Normal" },
  ],
  LFT: [
    { parameter: "Total Bilirubin", value: "", unit: "mg/dL", refRange: "0.2 - 1.2", flag: "Normal" },
    { parameter: "SGOT (AST)", value: "", unit: "U/L", refRange: "5 - 40", flag: "Normal" },
    { parameter: "SGPT (ALT)", value: "", unit: "U/L", refRange: "5 - 40", flag: "Normal" },
    { parameter: "Alkaline Phosphatase", value: "", unit: "U/L", refRange: "44 - 147", flag: "Normal" },
  ],
  RFT: [
    { parameter: "Blood Urea", value: "", unit: "mg/dL", refRange: "15 - 40", flag: "Normal" },
    { parameter: "Serum Creatinine", value: "", unit: "mg/dL", refRange: "0.6 - 1.2", flag: "Normal" },
    { parameter: "Serum Uric Acid", value: "", unit: "mg/dL", refRange: "3.5 - 7.2", flag: "Normal" },
  ],
  Thyroid: [
    { parameter: "TSH", value: "", unit: "µIU/mL", refRange: "0.4 - 4.2", flag: "Normal" },
    { parameter: "Free T3", value: "", unit: "pg/mL", refRange: "2.3 - 4.2", flag: "Normal" },
    { parameter: "Free T4", value: "", unit: "ng/dL", refRange: "0.8 - 1.8", flag: "Normal" },
  ],
  "Urine Routine": [
    { parameter: "Urine Albumin / Protein", value: "Nil", unit: "", refRange: "Nil", flag: "Normal" },
    { parameter: "Urine Sugar", value: "Nil", unit: "", refRange: "Nil", flag: "Normal" },
    { parameter: "Pus Cells", value: "", unit: "/HPF", refRange: "0 - 5", flag: "Normal" },
  ],
};

const SCAN_TEMPLATES: Record<string, string> = {
  "ANC Growth Scan":
    "FINDINGS:\nSingle live intrauterine fetus in cephalic presentation.\nFetal cardiac activity regular (FHR: 142 bpm).\nPlacenta: Anterior, Grade II maturity, away from internal os.\nAmniotic Fluid Index (AFI): Adequate.\n\nIMPRESSION:\nSingle live fetus with normal interval growth and adequate liquor.",
  "Obstetric Doppler":
    "FINDINGS:\nUmbilical Artery S/D ratio & PI within normal limits.\nMiddle Cerebral Artery (MCA) Doppler normal.\nNo evidence of uteroplacental insufficiency.\n\nIMPRESSION:\nNormal feto-placental Doppler study.",
  "Abdomen & Pelvis USG":
    "FINDINGS:\nLiver: Normal in size and echotexture. No focal lesion.\nGallbladder: Well distended, no calculi.\nKidneys: Bilateral kidneys normal in size and corticomedullary differentiation. No hydronephrosis or calculus.\nUrinary Bladder: Normal.\n\nIMPRESSION:\nNormal Ultrasonography of Abdomen & Pelvis.",
  "Chest X-Ray":
    "FINDINGS:\nBoth lung fields appear clear.\nCardiothoracic ratio within normal limits.\nBoth costophrenic angles are clear.\n\nIMPRESSION:\nNormal Chest Radiograph (PA View).",
};

function parseStructuredLabLines(summary: string): LabParamRow[] | null {
  const lines = summary
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const parsed: LabParamRow[] = [];
  const regex = /^(.+?):\s*(.+?)\s*\[Ref:\s*(.*?)\]\s*\((Normal|High|Low)\)$/i;

  for (const line of lines) {
    const m = line.match(regex);
    if (!m) return null;
    parsed.push({
      parameter: m[1].trim(),
      value: m[2].trim(),
      unit: "",
      refRange: m[3].trim(),
      flag: (m[4].charAt(0).toUpperCase() + m[4].slice(1).toLowerCase()) as LabParamRow["flag"],
    });
  }
  return parsed.length > 0 ? parsed : null;
}

export default function LabRadiologyClient({ initialReports }: Props) {
  const router = useRouter();
  const [reports, setReports] = useState<HmsLabReport[]>(initialReports);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "ready">("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  // Order form state
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [testName, setTestName] = useState("");
  const [category, setCategory] = useState<"lab" | "radiology">("lab");
  const [orderedBy, setOrderedBy] = useState<string>(INITIAL_DOCTORS[0]?.name ?? "Dr. Baseera Banu");

  // Result Entry Modal state
  const [activeReport, setActiveReport] = useState<HmsLabReport | null>(null);
  const [paramRows, setParamRows] = useState<LabParamRow[]>([]);
  const [scanText, setScanText] = useState("");
  const [selectedPrintReport, setSelectedPrintReport] = useState<HmsLabReport | null>(null);

  // Outside report upload state (ECG, ECHO, TMT, X-Ray, CT Scan)
  const [extName, setExtName] = useState("");
  const [extPhone, setExtPhone] = useState("");
  const [extTest, setExtTest] = useState("ECG");
  const [extNotes, setExtNotes] = useState("");
  const [extFile, setExtFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  async function handleOutsideUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!extFile || !extName.trim() || !extPhone.trim() || !extTest.trim()) return;
    setUploading(true);
    setUploadMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", extFile);
      fd.append("patientName", extName.trim());
      fd.append("phone", extPhone.trim());
      fd.append("testName", extTest.trim());
      fd.append("category", "radiology");
      fd.append("orderedBy", "Outside / External Report");
      fd.append("notes", extNotes.trim());

      const res = await fetch("/api/hms/report-file", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadMsg(data.error || "Upload failed.");
        return;
      }
      const { getHmsLabReports } = await import("@/app/hms/phase3-actions");
      setReports(await getHmsLabReports());
      setExtFile(null);
      setExtNotes("");
      setUploadMsg(`Uploaded ${extTest} for ${extName} — now viewable in Doctor Desk & Patient Portal.`);
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  const filtered = reports.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.patientName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.testName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = reports.filter((r) => r.status === "pending").length;
  const readyCount = reports.filter((r) => r.status === "ready").length;

  function openResultModal(item: HmsLabReport) {
    setActiveReport(item);
    if (item.category === "radiology") {
      setScanText(item.resultSummary || "");
      setParamRows([]);
    } else {
      const existingParsed = item.resultSummary
        ? parseStructuredLabLines(item.resultSummary)
        : null;
      if (existingParsed) {
        setParamRows(existingParsed);
        setScanText("");
      } else if (item.resultSummary) {
        setParamRows([
          { parameter: item.testName, value: item.resultSummary, unit: "", refRange: "—", flag: "Normal" },
        ]);
        setScanText("");
      } else {
        setParamRows([
          { parameter: item.testName, value: "", unit: "", refRange: "", flag: "Normal" },
        ]);
        setScanText("");
      }
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!patientName.trim() || !phone.trim() || !testName.trim()) return;
    setCreating(true);
    try {
      const { createLabOrder, getHmsLabReports } = await import(
        "@/app/hms/phase3-actions"
      );
      await createLabOrder({
        patientName: patientName.trim(),
        phone: phone.trim(),
        testName: testName.trim(),
        category,
        orderedBy,
      });
      const fresh = await getHmsLabReports();
      setReports(fresh);
      setPatientName("");
      setPhone("");
      setTestName("");
      router.refresh();
    } finally {
      setCreating(false);
    }
  }

  async function handlePublishFromModal(e: React.FormEvent) {
    e.preventDefault();
    if (!activeReport) return;

    let finalSummary = "";
    if (activeReport.category === "radiology") {
      finalSummary = scanText.trim();
    } else {
      const validRows = paramRows.filter((r) => r.parameter.trim() && r.value.trim());
      if (validRows.length === 0) return;
      finalSummary = validRows
        .map((r) => {
          const valWithUnit = r.unit.trim() ? `${r.value.trim()} ${r.unit.trim()}` : r.value.trim();
          return `${r.parameter.trim()}: ${valWithUnit} [Ref: ${r.refRange.trim() || "—"}] (${r.flag})`;
        })
        .join("\n");
    }

    if (!finalSummary) return;
    setBusyId(activeReport.id);
    try {
      const { publishLabResult, getHmsLabReports } = await import(
        "@/app/hms/phase3-actions"
      );
      await publishLabResult(activeReport.id, finalSummary);
      const fresh = await getHmsLabReports();
      setReports(fresh);
      const updated = fresh.find((f) => f.id === activeReport.id) || null;
      if (updated) setSelectedPrintReport(updated);
      setActiveReport(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteReport(item: HmsLabReport) {
    if (!window.confirm(`Delete lab order "${item.testName}" for ${item.patientName}?`)) return;
    setBusyId(item.id);
    try {
      const { deleteLabReport, getHmsLabReports } = await import(
        "@/app/hms/phase3-actions"
      );
      await deleteLabReport(item.id);
      const fresh = await getHmsLabReports();
      setReports(fresh);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  const structuredPrintRows = selectedPrintReport
    ? parseStructuredLabLines(selectedPrintReport.resultSummary)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102654]">
            Laboratory &amp; Radiology Worklist
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Order diagnostic tests, enter structured parameters or scan findings, and publish verified reports.
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            {pendingCount} Pending
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {readyCount} Ready
          </span>
        </div>
      </div>

      {/* Create Order Form */}
      <form
        onSubmit={handleCreateOrder}
        className="print:hidden bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#1B3B7B]/10 text-[#1B3B7B] flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[#102654] uppercase tracking-wider">
            New Lab / Scan Order
          </h2>
        </div>

        <div className="mb-3">
          <PatientLookupBar
            onSelect={(p) => {
              setPatientName(p.fullName);
              setPhone(p.phone);
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Patient Name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="tel"
            required
            placeholder="Phone (10 digits)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="text"
            required
            placeholder="Test / Scan Name (e.g. CBC, Anomaly Scan)"
            value={testName}
            onChange={(e) => setTestName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "lab" | "radiology")}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          >
            <option value="lab">Laboratory</option>
            <option value="radiology">Radiology / USG</option>
          </select>
          <select
            value={orderedBy}
            onChange={(e) => setOrderedBy(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          >
            {INITIAL_DOCTORS.map((d) => (
              <option key={d.slug} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B7B] hover:bg-[#102654] text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {creating ? "Creating Order..." : "Create Diagnostic Order"}
          </button>
        </div>
      </form>

      {/* Upload Outside Report (ECG / ECHO / TMT / X-Ray / CT Scan) */}
      <form
        onSubmit={handleOutsideUpload}
        className="print:hidden bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FFF0F2] text-[#E04F5F] flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#102654] uppercase tracking-wider">
                Upload Outside Report (ECG, ECHO, TMT, X-Ray, CT Scan)
              </h2>
              <p className="text-xs text-slate-500">
                Attach PDF or photo reports brought from external diagnostic centers (max 5 MB).
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ECG", "ECHO", "Treadmill (TMT)", "X-Ray", "CT Scan", "MRI"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setExtTest(chip)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  extTest === chip
                    ? "bg-[#1B3B7B] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {uploadMsg && (
          <p className="text-xs font-semibold text-[#1B3B7B] bg-blue-50 border border-blue-200 rounded-xl px-3 py-2">
            {uploadMsg}
          </p>
        )}

        <PatientLookupBar
          onSelect={(p) => {
            setExtName(p.fullName);
            setExtPhone(p.phone);
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          <input
            type="text"
            required
            placeholder="Patient Name *"
            value={extName}
            onChange={(e) => setExtName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="tel"
            required
            placeholder="Phone *"
            value={extPhone}
            onChange={(e) => setExtPhone(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            required
            placeholder="Report Type (e.g. ECG, CT Scan)"
            value={extTest}
            onChange={(e) => setExtTest(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="text"
            placeholder="Doctor Note / Impression (optional)"
            value={extNotes}
            onChange={(e) => setExtNotes(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="file"
            required
            accept=".pdf,image/jpeg,image/png,image/webp"
            onChange={(e) => setExtFile(e.target.files?.[0] || null)}
            className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#1B3B7B]/10 file:text-[#1B3B7B]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs sm:text-sm font-semibold disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload & Attach Report"}
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
          {(["all", "pending", "ready"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                filterStatus === tab
                  ? "bg-[#1B3B7B] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search patient, phone, or test..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
        </div>
      </div>

      {/* Worklist Table */}
      <div className="print:hidden bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Patient</th>
                <th className="py-3.5 px-4">Test / Scan</th>
                <th className="py-3.5 px-4">Ordered By</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Result &amp; Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No diagnostic orders match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#102654]">
                        {item.patientName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.phone}
                        {item.createdAt &&
                          ` · ${new Date(item.createdAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">
                        {item.testName}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          item.category === "radiology"
                            ? "bg-purple-50 text-purple-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {item.category === "radiology" ? (
                          <Scan className="w-3 h-3" />
                        ) : (
                          <FlaskConical className="w-3 h-3" />
                        )}
                        {item.category === "radiology" ? "Radiology" : "Lab"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.orderedBy}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.status === "ready" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => openResultModal(item)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            item.status === "ready"
                              ? "bg-slate-100 hover:bg-slate-200 text-slate-700"
                              : "bg-[#E04F5F] hover:bg-[#c93e4e] text-white"
                          }`}
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                          {item.status === "ready" ? "Edit Result" : "Enter Result"}
                        </button>
                        <Link
                          href={`/hms/billing?${new URLSearchParams({
                            name: item.patientName,
                            phone: item.phone,
                            category: "Scan/Lab",
                            item: item.testName,
                            amount: item.category === "radiology" ? "800" : "350",
                          }).toString()}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B3B7B]/10 hover:bg-[#1B3B7B] text-[#1B3B7B] hover:text-white text-xs font-semibold"
                          title="Send to Billing"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Bill
                        </Link>
                        {item.attachmentUrl && (
                          <a
                            href={item.attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold"
                            title={item.attachmentName || "View Attached File"}
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> File
                          </a>
                        )}
                        {item.status === "ready" && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPrintReport(item);
                              setTimeout(() => window.print(), 100);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#1B3B7B] text-slate-700 text-xs font-semibold"
                            title="Print Official Lab Report"
                          >
                            <Printer className="w-3.5 h-3.5" /> Print
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDeleteReport(item)}
                          className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E04F5F] disabled:opacity-40"
                          title="Delete Order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Result Entry Modal (Real Hospital Parameter & Scan Editor) */}
      {activeReport && (
        <div className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-[#102654] text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">
                  {activeReport.testName} — Result Entry
                </h3>
                <p className="text-xs text-blue-200">
                  Patient: {activeReport.patientName} ({activeReport.phone}) · Ordered by {activeReport.orderedBy}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="p-1 text-white/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishFromModal} className="p-6 overflow-y-auto space-y-4">
              {activeReport.category === "lab" ? (
                <>
                  {/* 1-Click Lab Templates */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#E04F5F]" /> Lab Templates:
                    </span>
                    {Object.entries(LAB_TEMPLATES).map(([name, rows]) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setParamRows(rows.map((r) => ({ ...r })))}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#1B3B7B] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                      >
                        {name}
                      </button>
                    ))}
                  </div>

                  {/* Parameter Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                        <tr>
                          <th className="py-2 px-3">Parameter</th>
                          <th className="py-2 px-3">Observed Value</th>
                          <th className="py-2 px-3">Unit</th>
                          <th className="py-2 px-3">Normal Range</th>
                          <th className="py-2 px-3">Flag</th>
                          <th className="py-2 px-2"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paramRows.map((row, idx) => (
                          <tr key={idx}>
                            <td className="p-2">
                              <input
                                type="text"
                                required
                                value={row.parameter}
                                onChange={(e) =>
                                  setParamRows((prev) =>
                                    prev.map((r, i) => (i === idx ? { ...r, parameter: e.target.value } : r))
                                  )
                                }
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                required
                                placeholder="Value"
                                value={row.value}
                                onChange={(e) =>
                                  setParamRows((prev) =>
                                    prev.map((r, i) => (i === idx ? { ...r, value: e.target.value } : r))
                                  )
                                }
                                className="w-full px-2 py-1.5 border border-slate-200 rounded-lg font-semibold"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                placeholder="g/dL"
                                value={row.unit}
                                onChange={(e) =>
                                  setParamRows((prev) =>
                                    prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r))
                                  )
                                }
                                className="w-20 px-2 py-1.5 border border-slate-200 rounded-lg"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                placeholder="12.0 - 15.5"
                                value={row.refRange}
                                onChange={(e) =>
                                  setParamRows((prev) =>
                                    prev.map((r, i) => (i === idx ? { ...r, refRange: e.target.value } : r))
                                  )
                                }
                                className="w-28 px-2 py-1.5 border border-slate-200 rounded-lg"
                              />
                            </td>
                            <td className="p-2">
                              <select
                                value={row.flag}
                                onChange={(e) =>
                                  setParamRows((prev) =>
                                    prev.map((r, i) =>
                                      i === idx ? { ...r, flag: e.target.value as LabParamRow["flag"] } : r
                                    )
                                  )
                                }
                                className={`px-2 py-1.5 border rounded-lg font-semibold ${
                                  row.flag === "High"
                                    ? "bg-rose-50 border-rose-200 text-[#E04F5F]"
                                    : row.flag === "Low"
                                      ? "bg-amber-50 border-amber-200 text-amber-700"
                                      : "bg-white border-slate-200 text-emerald-700"
                                }`}
                              >
                                <option value="Normal">Normal</option>
                                <option value="High">High</option>
                                <option value="Low">Low</option>
                              </select>
                            </td>
                            <td className="p-2">
                              {paramRows.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setParamRows((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="p-1 text-[#E04F5F]"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setParamRows((prev) => [
                        ...prev,
                        { parameter: "", value: "", unit: "", refRange: "", flag: "Normal" },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B7B] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Parameter Row
                  </button>
                </>
              ) : (
                <>
                  {/* 1-Click Scan Templates */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#E04F5F]" /> Scan Templates:
                    </span>
                    {Object.entries(SCAN_TEMPLATES).map(([name, text]) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setScanText(text)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#1B3B7B] hover:text-white text-xs font-semibold text-slate-700 transition-colors"
                      >
                        {name}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={9}
                    required
                    placeholder="Enter Ultrasound / Radiology Findings & Impression..."
                    value={scanText}
                    onChange={(e) => setScanText(e.target.value)}
                    className="w-full px-3.5 py-3 text-sm leading-relaxed border border-slate-200 rounded-xl focus:outline-none focus:border-[#1B3B7B]"
                  />
                </>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveReport(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === activeReport.id}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E04F5F] hover:bg-[#c93e4e] text-white text-xs font-semibold disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {busyId === activeReport.id ? "Publishing..." : "Verify & Publish Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Official Medical Lab / Radiology Report */}
      {selectedPrintReport && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 print:border-0 print:p-0 text-slate-900">
          <div className="flex flex-wrap items-start justify-between border-b-2 border-[#1B3B7B] pb-4 gap-4">
            <div className="flex items-center gap-3.5">
              <HospitalLogo className="w-12 h-12 shrink-0" />
              <div>
                <h2 className="font-sans text-xl font-bold tracking-tight text-[#1B3B7B]">
                  GANI HOSPITAL — DIAGNOSTICS &amp; LAB REPORT
                </h2>
                <p className="text-xs font-semibold text-slate-700">
                  Clinical Laboratory &amp; Ultrasound / Radiology Department
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 · Ph: 04633 - 299300
                </p>
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-700 text-white font-bold uppercase mb-1">
                Verified Report
              </span>
              <p className="font-semibold text-slate-700">
                {selectedPrintReport.createdAt
                  ? new Date(selectedPrintReport.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm">
            <div>
              <span className="text-slate-600">Patient Name:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.patientName}</strong>
            </div>
            <div>
              <span className="text-slate-600">Mobile:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.phone}</strong>
            </div>
            <div>
              <span className="text-slate-600">Investigation:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.testName}</strong>
            </div>
            <div>
              <span className="text-slate-600">Referred By:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.orderedBy}</strong>
            </div>
          </div>

          {structuredPrintRows ? (
            <table className="w-full text-sm border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-4 text-left border-b">Test Parameter</th>
                  <th className="py-2.5 px-4 text-left border-b">Observed Value</th>
                  <th className="py-2.5 px-4 text-left border-b">Reference Range</th>
                  <th className="py-2.5 px-4 text-left border-b">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {structuredPrintRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{row.parameter}</td>
                    <td className="py-2.5 px-4 font-bold text-[#102654]">{row.value}</td>
                    <td className="py-2.5 px-4 text-slate-600">{row.refRange}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                          row.flag === "High"
                            ? "bg-rose-50 text-[#E04F5F]"
                            : row.flag === "Low"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {row.flag}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="rounded-xl border border-slate-200 p-5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1B3B7B]">
                Clinical Findings / Result Summary
              </p>
              <p className="text-base leading-relaxed font-medium text-slate-900 whitespace-pre-wrap">
                {selectedPrintReport.resultSummary}
              </p>
            </div>
          )}

          <div className="flex items-end justify-between pt-8 text-xs text-slate-600">
            <p>Note: Correlate clinically with treating physician.</p>
            <div className="text-center border-t border-slate-300 pt-1.5 px-5">
              <p className="font-semibold text-slate-800">Lab / Radiology In-Charge</p>
              <p>Gani Hospital Diagnostics</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
