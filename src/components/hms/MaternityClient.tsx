"use client";

import { useState } from "react";
import { Baby, CalendarClock, Plus, Trash2 } from "lucide-react";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import type { HmsMaternityCase, HmsOtCase } from "@/lib/hms-db";
import { INITIAL_DOCTORS } from "@/lib/constants";

export default function MaternityClient({
  initialCases,
  initialOt,
}: {
  initialCases: HmsMaternityCase[];
  initialOt: HmsOtCase[];
}) {
  const [cases, setCases] = useState<HmsMaternityCase[]>(initialCases);
  const [otCases, setOtCases] = useState<HmsOtCase[]>(initialOt);
  const [tab, setTab] = useState<"anc" | "delivery" | "ot">("anc");

  // ANC / Delivery Form
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [lmpDate, setLmpDate] = useState("");
  const [riskTag, setRiskTag] = useState("Normal");
  const [deliveryType, setDeliveryType] = useState("Normal Delivery");
  const [babyGender, setBabyGender] = useState("Female");
  const [birthWeight, setBirthWeight] = useState("");
  const [apgar, setApgar] = useState("9/10");
  const [nicuAdmitted, setNicuAdmitted] = useState(false);
  const [notes, setNotes] = useState("");

  // OT Form
  const [otPatient, setOtPatient] = useState("");
  const [procedureName, setProcedureName] = useState("");
  const [departmentName, setDepartmentName] = useState("Obstetrics & Gynecology");
  const [surgeonName, setSurgeonName] = useState<string>(INITIAL_DOCTORS[0].name);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("10:00 AM");
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    const { getMaternityAndOtData } = await import("@/app/hms/phase2-actions");
    const d = await getMaternityAndOtData();
    setCases(d.cases);
    setOtCases(d.otCases);
  };

  const handleDeleteMaternity = async (c: HmsMaternityCase) => {
    if (!window.confirm(`Delete maternity record for ${c.patientName}?`)) return;
    const { deleteMaternityCase } = await import("@/app/hms/phase2-actions");
    const res = await deleteMaternityCase(c.id);
    if (res.success) await reload();
  };

  const handleDeleteOt = async (o: HmsOtCase) => {
    if (!window.confirm(`Cancel OT schedule for ${o.patientName} (${o.procedureName})?`)) return;
    const { deleteOtCase } = await import("@/app/hms/phase2-actions");
    const res = await deleteOtCase(o.id);
    if (res.success) await reload();
  };

  const calcEdd = (lmp: string) => {
    if (!lmp) return "";
    const d = new Date(`${lmp}T00:00:00`);
    if (Number.isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + 280);
    return d.toISOString().split("T")[0];
  };

  const handleAddMaternity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !phone.trim()) return;
    setBusy(true);
    try {
      const { addMaternityCase } = await import("@/app/hms/phase2-actions");
      await addMaternityCase({
        patientName,
        phone,
        caseType: tab === "delivery" ? "delivery" : "anc",
        lmpDate,
        eddDate: calcEdd(lmpDate),
        riskTag,
        deliveryType: tab === "delivery" ? deliveryType : "",
        babyGender: tab === "delivery" ? babyGender : "",
        birthWeight: tab === "delivery" ? birthWeight : "",
        apgar: tab === "delivery" ? apgar : "",
        nicuAdmitted: tab === "delivery" ? nicuAdmitted : false,
        notes,
      });
      setPatientName("");
      setPhone("");
      setLmpDate("");
      setBirthWeight("");
      setNotes("");
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const handleAddOt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otPatient.trim() || !procedureName.trim() || !scheduledDate) return;
    setBusy(true);
    try {
      const { addOtSchedule } = await import("@/app/hms/phase2-actions");
      await addOtSchedule({
        patientName: otPatient,
        procedureName,
        departmentName,
        surgeonName,
        scheduledDate,
        scheduledTime,
      });
      setOtPatient("");
      setProcedureName("");
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const handleOtStatus = async (id: number, status: HmsOtCase["status"]) => {
    const { updateOtStatus } = await import("@/app/hms/phase2-actions");
    await updateOtStatus(id, status);
    await reload();
  };

  const ancList = cases.filter((c) => c.caseType === "anc");
  const deliveryList = cases.filter((c) => c.caseType === "delivery");

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Maternity, NICU &amp; Operation Theater
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          ANC pregnancy register, delivery &amp; birth log, NICU tracking, and planned OT schedule.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "anc", label: `ANC Register (${ancList.length})` },
          { id: "delivery", label: `Delivery & Births (${deliveryList.length})` },
          { id: "ot", label: `OT Schedule (${otCases.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-[#1B3B7B] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:border-[#1B3B7B]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== "ot" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddMaternity}
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h2 className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
              <Baby className="w-4 h-4 text-[#E04F5F]" />
              {tab === "anc" ? "Add ANC Expectant Mother" : "Record Delivery & Birth"}
            </h2>
            <PatientLookupBar
              onSelect={(p) => {
                setPatientName(p.fullName);
                setPhone(p.phone);
              }}
            />
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Mother's Name *"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number *"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            {tab === "anc" ? (
              <>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">LMP Date</label>
                  <input
                    type="date"
                    value={lmpDate}
                    onChange={(e) => setLmpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <select
                  value={riskTag}
                  onChange={(e) => setRiskTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="Normal">Normal Risk</option>
                  <option value="High Risk - PIH">High Risk — PIH / BP</option>
                  <option value="High Risk - GDM">High Risk — GDM</option>
                  <option value="High Risk - Anemia">High Risk — Anemia</option>
                </select>
              </>
            ) : (
              <>
                <select
                  value={deliveryType}
                  onChange={(e) => setDeliveryType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="Normal Delivery">Normal Delivery</option>
                  <option value="LSCS (C-Section)">LSCS (C-Section)</option>
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={babyGender}
                    onChange={(e) => setBabyGender(e.target.value)}
                    className="px-2 py-2 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Female">Girl</option>
                    <option value="Male">Boy</option>
                  </select>
                  <input
                    type="text"
                    value={birthWeight}
                    onChange={(e) => setBirthWeight(e.target.value)}
                    placeholder="Wt (3.1 kg)"
                    className="px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={apgar}
                    onChange={(e) => setApgar(e.target.value)}
                    placeholder="APGAR"
                    className="px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={nicuAdmitted}
                    onChange={(e) => setNicuAdmitted(e.target.checked)}
                  />
                  Admitted to NICU
                </label>
              </>
            )}
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Clinical notes..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-[#1B3B7B] hover:bg-[#102654] text-white py-2.5 rounded-xl text-sm font-semibold"
            >
              {busy ? "Saving..." : "Save Record"}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-heading font-semibold text-sm text-slate-900">
              {tab === "anc" ? "Registered Expectant Mothers" : "Delivery & Birth Register"}
            </div>
            <div className="divide-y divide-slate-100">
              {(tab === "anc" ? ancList : deliveryList).map((c) => (
                <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {c.patientName} <span className="text-xs text-slate-400">· {c.phone}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {c.caseType === "anc"
                        ? `LMP: ${c.lmpDate || "—"} · EDD: ${c.eddDate || "—"}`
                        : `${c.deliveryType} · Baby: ${c.babyGender} (${c.birthWeight || "—"}, APGAR ${c.apgar || "—"})`}
                    </p>
                    {c.notes && <p className="text-xs text-slate-400 mt-0.5">{c.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        c.riskTag.includes("High")
                          ? "bg-red-100 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {c.riskTag}
                    </span>
                    {c.nicuAdmitted && (
                      <span className="text-[11px] font-bold bg-[#FFF0F2] text-[#E04F5F] px-2 py-0.5 rounded-full">
                        NICU
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMaternity(c)}
                      className="inline-flex items-center px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-[#E04F5F]"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddOt}
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
          >
            <h2 className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E04F5F]" /> Schedule OT Procedure
            </h2>
            <PatientLookupBar
              onSelect={(p) => {
                setOtPatient(p.fullName);
              }}
            />
            <input
              type="text"
              required
              value={otPatient}
              onChange={(e) => setOtPatient(e.target.value)}
              placeholder="Patient Name *"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              value={procedureName}
              onChange={(e) => setProcedureName(e.target.value)}
              placeholder="Procedure (e.g., Elective LSCS, Hernia)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="Obstetrics & Gynecology">Obstetrics &amp; Gynecology</option>
              <option value="General Surgery">General Surgery</option>
              <option value="ENT">ENT</option>
              <option value="Urology">Urology</option>
            </select>
            <select
              value={surgeonName}
              onChange={(e) => setSurgeonName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {INITIAL_DOCTORS.map((d) => (
                <option key={d.slug} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                placeholder="10:00 AM"
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-[#1B3B7B] hover:bg-[#102654] text-white py-2.5 rounded-xl text-sm font-semibold"
            >
              {busy ? "Scheduling..." : "Add to OT Schedule"}
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#1B3B7B]" /> Operation Theater Schedule
            </div>
            <div className="divide-y divide-slate-100">
              {otCases.map((o) => (
                <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {o.procedureName} — <span className="text-[#1B3B7B]">{o.patientName}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {o.surgeonName} · {o.departmentName} · {o.scheduledDate} at {o.scheduledTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 capitalize">
                      {o.status.replace("_", " ")}
                    </span>
                    {o.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleOtStatus(o.id, o.status === "scheduled" ? "in_ot" : "completed")
                        }
                        className="text-[11px] font-semibold px-2.5 py-1 rounded bg-[#1B3B7B] text-white"
                      >
                        {o.status === "scheduled" ? "Start OT" : "Complete"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteOt(o)}
                      className="inline-flex items-center px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-[#E04F5F]"
                      title="Cancel / Delete OT"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
