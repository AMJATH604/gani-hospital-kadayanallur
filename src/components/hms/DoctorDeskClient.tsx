"use client";

import { useEffect, useState } from "react";
import { Megaphone, Printer, CheckCircle2, HeartPulse, History, Sparkles, Search } from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { INITIAL_DOCTORS } from "@/lib/constants";
import type { HmsOpdToken } from "@/lib/hms-db";

const RX_PRESETS: Array<{ label: string; text: string }> = [
  {
    label: "ANC Prenatal",
    text: "1. Tab. Folic Acid 5mg — 0-1-0 x 30 days\n2. Tab. Iron + Calcium — 0-1-0 (after lunch) x 30 days\n3. Plenty of oral fluids & balanced diet",
  },
  {
    label: "Fever / URI",
    text: "1. Tab. Paracetamol 650mg — 1-0-1 (SOS Fever) x 3 days\n2. Tab. Cetirizine 10mg — 0-0-1 x 5 days\n3. Steam inhalation & warm water",
  },
  {
    label: "Gastritis",
    text: "1. Cap. Pantoprazole 40mg — 1-0-0 (Before Breakfast) x 7 days\n2. Syp. Sucralfate 10ml — 1-0-1 (Before Food) x 5 days",
  },
  {
    label: "Post-Op Care",
    text: "1. Tab. Cefixime 200mg — 1-0-1 x 5 days\n2. Tab. Aceclofenac + Paracetamol — 1-0-1 x 5 days\n3. Keep dressing clean & dry",
  },
];

export default function DoctorDeskClient({
  initialTokens,
  defaultDoctorSlug,
}: {
  initialTokens: HmsOpdToken[];
  defaultDoctorSlug: string;
}) {
  const [tokens, setTokens] = useState<HmsOpdToken[]>(initialTokens);
  const [doctorSlug, setDoctorSlug] = useState(defaultDoctorSlug);

  const doctorTokens = tokens.filter((t) => t.doctorSlug === doctorSlug);
  const [selectedTokenId, setSelectedTokenId] = useState<number | null>(null);
  const activePatient =
    (selectedTokenId
      ? doctorTokens.find((t) => t.id === selectedTokenId)
      : null) ||
    doctorTokens.find((t) => t.status === "in_consultation") ||
    doctorTokens.find((t) => t.status === "waiting") ||
    doctorTokens.find((t) => t.status === "completed") ||
    null;

  const [complaints, setComplaints] = useState(activePatient?.complaints || "");
  const [diagnosis, setDiagnosis] = useState(activePatient?.diagnosis || "");
  const [prescription, setPrescription] = useState(activePatient?.prescription || "");
  const [labOrders, setLabOrders] = useState(activePatient?.labOrders || "");
  const [followUpDate, setFollowUpDate] = useState(activePatient?.followUpDate || "");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [queueSearch, setQueueSearch] = useState("");
  const [pastVisits, setPastVisits] = useState<
    Array<{ id: number; queueDate: string; doctorName: string; diagnosis: string; prescription: string }>
  >([]);

  useEffect(() => {
    let active = true;
    if (!activePatient?.phone) {
      setPastVisits([]);
      return;
    }
    import("@/app/hms/actions").then(({ getPatientPastVisits }) =>
      getPatientPastVisits(activePatient.phone, activePatient.id).then((rows) => {
        if (active) setPastVisits(rows);
      })
    );
    return () => {
      active = false;
    };
  }, [activePatient?.id, activePatient?.phone]);

  const syncForm = (tok: HmsOpdToken | null) => {
    setComplaints(tok?.complaints || "");
    setDiagnosis(tok?.diagnosis || "");
    setPrescription(tok?.prescription || "");
    setLabOrders(tok?.labOrders || "");
    setFollowUpDate(tok?.followUpDate || "");
  };

  const handleDoctorChange = (slug: string) => {
    setDoctorSlug(slug);
    setSelectedTokenId(null);
    const list = tokens.filter((t) => t.doctorSlug === slug);
    const nextActive =
      list.find((t) => t.status === "in_consultation") ||
      list.find((t) => t.status === "waiting") ||
      list.find((t) => t.status === "completed") ||
      null;
    syncForm(nextActive);
    setNotice(null);
  };

  const handleSelectPatient = (tok: HmsOpdToken) => {
    setSelectedTokenId(tok.id);
    syncForm(tok);
    setNotice(null);
  };

  const handleCallNext = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const { callNextPatientForDoctor, getTodayOpdTokens } = await import(
        "@/app/hms/actions"
      );
      const res = await callNextPatientForDoctor(doctorSlug);
      const fresh = await getTodayOpdTokens();
      setTokens(fresh);
      setSelectedTokenId(res.called?.id || null);
      syncForm(res.called || null);
      setNotice(
        res.called
          ? `Called ${res.called.tokenCode} (${res.called.patientName}) to ${res.called.roomLabel} — updated on TV Board.`
          : "No waiting patients remaining in queue."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSaveConsult = async (markCompleted: boolean) => {
    if (!activePatient) return;
    setBusy(true);
    setNotice(null);
    try {
      const { saveDoctorConsultation, getTodayOpdTokens } = await import(
        "@/app/hms/actions"
      );
      await saveDoctorConsultation(activePatient.id, {
        complaints,
        diagnosis,
        prescription,
        labOrders,
        followUpDate,
        markCompleted,
      });
      const fresh = await getTodayOpdTokens();
      setTokens(fresh);
      setNotice(
        markCompleted
          ? `Saved & completed consultation for ${activePatient.tokenCode}.`
          : `Saved consultation notes for ${activePatient.tokenCode}.`
      );
    } finally {
      setBusy(false);
    }
  };

  const matchesQueueSearch = (t: HmsOpdToken) => {
    if (!queueSearch.trim()) return true;
    const q = queueSearch.toLowerCase();
    return (
      t.patientName.toLowerCase().includes(q) ||
      t.tokenCode.toLowerCase().includes(q) ||
      t.phone.toLowerCase().includes(q)
    );
  };
  const waitingList = doctorTokens.filter((t) => t.status === "waiting" && matchesQueueSearch(t));
  const completedList = doctorTokens.filter((t) => t.status === "completed" && matchesQueueSearch(t));

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Doctor Consultation &amp; Rx Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Call next patient to update the TV Token Board, review Nurse vitals, and print OP slips.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={doctorSlug}
            onChange={(e) => handleDoctorChange(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-800"
          >
            {INITIAL_DOCTORS.map((d) => {
              const wCount = tokens.filter(
                (t) =>
                  t.doctorSlug === d.slug &&
                  (t.status === "waiting" || t.status === "in_consultation")
              ).length;
              return (
                <option key={d.slug} value={d.slug}>
                  {d.name} ({d.department}){wCount > 0 ? ` — ${wCount} active` : ""}
                </option>
              );
            })}
          </select>
          <button
            type="button"
            disabled={busy}
            onClick={handleCallNext}
            className="inline-flex items-center gap-2 bg-[#E04F5F] hover:bg-[#c83e4e] disabled:opacity-60 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
          >
            <Megaphone className="w-4 h-4" /> Call Next Patient
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center gap-2 print:hidden">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Waiting Queue Column */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 overflow-hidden h-fit print:hidden">
          <div className="px-4 py-3 border-b border-slate-100 space-y-2">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
              Waiting Queue ({waitingList.length})
            </span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queueSearch}
                onChange={(e) => setQueueSearch(e.target.value)}
                placeholder="Search name, token, phone..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B3B7B]"
              />
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {waitingList.length === 0 ? (
              <p className="p-5 text-xs text-slate-400 text-center">No patients waiting.</p>
            ) : (
              waitingList.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => handleSelectPatient(w)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                    activePatient?.id === w.id ? "bg-blue-50/60" : ""
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      <span className="text-[#1B3B7B] font-bold mr-2">{w.tokenCode}</span>
                      {w.patientName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {w.age ? `${w.age}y · ` : ""}{w.phone}
                    </p>
                  </div>
                  {w.isEmergency && (
                    <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded">
                      EMG
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          {completedList.length > 0 && (
            <>
              <div className="px-4 py-2.5 border-y border-slate-100 bg-slate-50/70">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Completed Today ({completedList.length})
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {completedList.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectPatient(c)}
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      activePatient?.id === c.id ? "bg-emerald-50/60" : ""
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        <span className="text-emerald-700 font-bold mr-2">{c.tokenCode}</span>
                        {c.patientName}
                      </p>
                      <p className="text-[11px] text-slate-400">{c.phone}</p>
                    </div>
                    <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                      Done
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Active Consultation & Printable Letterhead */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          {/* Print Letterhead */}
          <div className="hidden print:flex items-center justify-between gap-4 border-b-2 border-[#1B3B7B] pb-4 mb-4">
            <div className="flex items-center gap-3.5">
              <HospitalLogo className="w-12 h-12 shrink-0" />
              <div>
                <h2 className="font-sans text-xl font-bold tracking-tight text-[#1B3B7B]">
                  GANI HOSPITAL
                </h2>
                <p className="text-xs font-semibold text-slate-800">
                  Maternity, Child Care &amp; Multi-Specialty Hospital · 24/7 Emergency
                </p>
                <p className="text-xs text-slate-600">
                  314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 / 9787381234 · Ph: 04633 - 299300
                </p>
              </div>
            </div>
            <div className="text-right text-xs text-slate-700">
              <p className="font-bold text-[#102654]">Dr. A. Usman, M.B.B.S., Dip. Diab.</p>
              <p className="font-bold text-[#102654]">Dr. Baseera Banu, M.B.B.S., DGO., M.S. (OG)</p>
              <p className="text-slate-500 mt-0.5">OP CONSULTATION &amp; Rx SLIP</p>
            </div>
          </div>

          {activePatient ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <span className="inline-block text-xs font-bold bg-[#1B3B7B] text-white px-2.5 py-0.5 rounded-md mr-2">
                    {activePatient.tokenCode}
                  </span>
                  <span className="font-display text-xl font-bold text-slate-900">
                    {activePatient.patientName}
                  </span>
                  <p className="text-xs text-slate-500 mt-1">
                    {activePatient.doctorName} ({activePatient.roomLabel}) · Phone: {activePatient.phone}
                    {activePatient.age ? ` · Age: ${activePatient.age}` : ""}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 border border-slate-200 hover:border-[#1B3B7B] text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold print:hidden"
                >
                  <Printer className="w-3.5 h-3.5" /> Print OP Slip
                </button>
              </div>

              {/* Nurse Vitals Strip */}
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 flex flex-wrap items-center gap-4 text-xs">
                <span className="font-semibold text-[#1B3B7B] flex items-center gap-1">
                  <HeartPulse className="w-3.5 h-3.5 text-[#E04F5F]" /> Vitals:
                </span>
                <span>BP: <strong>{activePatient.vitals?.bp || "—"}</strong></span>
                <span>Pulse: <strong>{activePatient.vitals?.pulse || "—"}</strong></span>
                <span>Temp: <strong>{activePatient.vitals?.temp || "—"}</strong></span>
                <span>SpO₂: <strong>{activePatient.vitals?.spo2 || "—"}</strong></span>
                <span>Wt: <strong>{activePatient.vitals?.weight || "—"}</strong></span>
                {activePatient.vitals?.lmp && (
                  <span>LMP: <strong>{activePatient.vitals.lmp}</strong></span>
                )}
              </div>

              {/* Returning Patient Past Visits */}
              {pastVisits.length > 0 && (
                <details className="rounded-xl bg-amber-50/60 border border-amber-200 p-3 text-xs print:hidden">
                  <summary className="cursor-pointer font-semibold text-amber-900 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-amber-700" />
                    Previous Visits ({pastVisits.length}) — Click to view past Diagnosis &amp; Rx
                  </summary>
                  <div className="mt-2.5 space-y-2">
                    {pastVisits.map((pv) => (
                      <div key={pv.id} className="bg-white rounded-lg border border-amber-200/80 p-2.5 space-y-1">
                        <p className="font-semibold text-[#102654]">
                          {pv.queueDate} · {pv.doctorName}
                        </p>
                        {pv.diagnosis && <p className="text-slate-700"><strong>Dx:</strong> {pv.diagnosis}</p>}
                        {pv.prescription && (
                          <pre className="font-mono text-[11px] text-slate-600 whitespace-pre-wrap">{pv.prescription}</pre>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Clinical Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Chief Complaints
                  </label>
                  <textarea
                    rows={2}
                    value={complaints}
                    onChange={(e) => setComplaints(e.target.value)}
                    placeholder="Symptoms / duration..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Diagnosis / Assessment
                  </label>
                  <textarea
                    rows={2}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="Clinical diagnosis..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-semibold text-slate-600">
                    Rx — Prescription (Medicines, Dosage &amp; Days)
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#E04F5F]" /> Quick Rx:
                    </span>
                    {RX_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() =>
                          setPrescription((prev) =>
                            prev.trim() ? `${prev.trim()}\n${p.text}` : p.text
                          )
                        }
                        className="px-2 py-0.5 rounded bg-slate-100 hover:bg-[#1B3B7B] hover:text-white text-[11px] font-medium text-slate-700 transition-colors"
                      >
                        + {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder={"1. Tab. Paracetamol 500mg — 1-0-1 x 3 days\n2. Cap. Folic Acid 5mg — 0-1-0 x 30 days"}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm sm:text-base font-sans leading-relaxed text-slate-900 focus:outline-none focus:border-[#1B3B7B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Lab / Ultrasound Orders
                  </label>
                  <input
                    type="text"
                    value={labOrders}
                    onChange={(e) => setLabOrders(e.target.value)}
                    placeholder="e.g., CBC, Blood Sugar, Anomaly Scan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 print:hidden">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSaveConsult(false)}
                  className="border border-[#1B3B7B] text-[#1B3B7B] hover:bg-[#1B3B7B]/5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSaveConsult(true)}
                  className="bg-[#1B3B7B] hover:bg-[#102654] text-white px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold"
                >
                  Save &amp; Complete Visit
                </button>
              </div>

              {/* Print Signature Footer */}
              <div className="hidden print:flex items-end justify-between pt-10 mt-6 border-t border-slate-200 text-xs text-slate-700">
                <div>
                  <p className="font-semibold">
                    {followUpDate ? `Next Follow-Up: ${followUpDate}` : "24/7 Emergency Helpline: 7695858677"}
                  </p>
                  <p className="text-slate-500">Gani Hospital, Main Bazaar Road, Kadayanallur</p>
                </div>
                <div className="text-center border-t border-slate-400 pt-1.5 px-6">
                  <p className="font-bold text-slate-900">{activePatient.doctorName}</p>
                  <p>Doctor&apos;s Signature</p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              No patients queued for this doctor today. Issue a token in Front Office or switch doctor above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
