"use client";

import { useState } from "react";
import Link from "next/link";
import { BedDouble, CheckCircle2, Sparkles, FileText, Activity, Receipt, ArrowRightLeft } from "lucide-react";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import type { HmsBed, HmsIpdLog } from "@/lib/hms-db";
import { INITIAL_DOCTORS } from "@/lib/constants";

const wardOrder: HmsBed["wardName"][] = [
  "General Ward",
  "AC Private",
  "Labor Ward",
  "NICU",
];

export default function IpdWardsClient({ initialBeds }: { initialBeds: HmsBed[] }) {
  const [beds, setBeds] = useState<HmsBed[]>(initialBeds);
  const [selectedBed, setSelectedBed] = useState<HmsBed | null>(null);
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [doctorName, setDoctorName] = useState<string>(INITIAL_DOCTORS[0].name);
  const [busy, setBusy] = useState(false);

  // IPD Ward Rounds & Sugar/BP Chart state
  const [chartBed, setChartBed] = useState<HmsBed | null>(null);
  const [transferFromBed, setTransferFromBed] = useState<HmsBed | null>(null);
  const [transferToId, setTransferToId] = useState<string>("");

  const availableBeds = beds.filter((b) => b.status === "available");

  const handleTransferBed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferFromBed || !transferToId) return;
    setBusy(true);
    try {
      const { transferHmsBed, getHmsBeds } = await import("@/app/hms/phase2-actions");
      const res = await transferHmsBed(transferFromBed.id, Number(transferToId));
      if (res.success) {
        setTransferFromBed(null);
        setTransferToId("");
        setBeds(await getHmsBeds());
      }
    } finally {
      setBusy(false);
    }
  };
  const [chartLogs, setChartLogs] = useState<HmsIpdLog[]>([]);
  const [logBp, setLogBp] = useState("");
  const [logSugar, setLogSugar] = useState("");
  const [logTemp, setLogTemp] = useState("");
  const [logSpo2, setLogSpo2] = useState("");
  const [logPulse, setLogPulse] = useState("");
  const [logInsulin, setLogInsulin] = useState("");
  const [logNotes, setLogNotes] = useState("");
  const [logNextCheck, setLogNextCheck] = useState("");

  const openRoundsChart = async (bed: HmsBed) => {
    setChartBed(bed);
    const { getIpdLogsForBed } = await import("@/app/hms/phase2-actions");
    setChartLogs(await getIpdLogsForBed(bed.id));
  };

  const handleSaveRoundLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chartBed) return;
    setBusy(true);
    try {
      const { addIpdLog, getIpdLogsForBed } = await import("@/app/hms/phase2-actions");
      await addIpdLog({
        bedId: chartBed.id,
        bedNumber: chartBed.bedNumber,
        patientName: chartBed.patientName,
        patientPhone: chartBed.patientPhone,
        bp: logBp,
        sugarGrbs: logSugar,
        temp: logTemp,
        spo2: logSpo2,
        pulse: logPulse,
        ivOrInsulin: logInsulin,
        clinicalNotes: logNotes,
        nextCheckAt: logNextCheck,
      });
      setLogBp("");
      setLogSugar("");
      setLogTemp("");
      setLogSpo2("");
      setLogPulse("");
      setLogInsulin("");
      setLogNotes("");
      setLogNextCheck("");
      setChartLogs(await getIpdLogsForBed(chartBed.id));
    } finally {
      setBusy(false);
    }
  };

  const occupiedCount = beds.filter((b) => b.status === "occupied").length;
  const availableCount = beds.filter((b) => b.status === "available").length;

  const refreshBeds = async () => {
    const { getHmsBeds } = await import("@/app/hms/phase2-actions");
    setBeds(await getHmsBeds());
  };

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBed || !patientName.trim()) return;
    setBusy(true);
    try {
      const { updateHmsBed } = await import("@/app/hms/phase2-actions");
      await updateHmsBed({
        bedId: selectedBed.id,
        status: "occupied",
        patientName,
        patientPhone,
        doctorName,
      });
      setSelectedBed(null);
      setPatientName("");
      setPatientPhone("");
      await refreshBeds();
    } finally {
      setBusy(false);
    }
  };

  const handleBedStatus = async (bed: HmsBed, status: HmsBed["status"]) => {
    setBusy(true);
    try {
      const { updateHmsBed } = await import("@/app/hms/phase2-actions");
      await updateHmsBed({ bedId: bed.id, status });
      await refreshBeds();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            IPD &amp; 30-Bed Ward Map
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Live bed status across General Ward (16), AC Private (6), Labor Ward (4), and NICU (4).
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {availableCount} Available
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#1B3B7B]/10 text-[#1B3B7B] border border-[#1B3B7B]/20">
            {occupiedCount} Occupied ({Math.round((occupiedCount / Math.max(1, beds.length)) * 100)}%)
          </span>
        </div>
      </div>

      {/* Admit Form Modal/Drawer */}
      {selectedBed && (
        <form
          onSubmit={handleAdmit}
          className="bg-white rounded-2xl border-2 border-[#1B3B7B] p-5 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-sm text-[#102654]">
              Admit Patient to {selectedBed.wardName} · {selectedBed.bedNumber}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedBed(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>
          <PatientLookupBar
            onSelect={(p) => {
              setPatientName(p.fullName);
              setPatientPhone(p.phone);
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Patient Name *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="tel"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              placeholder="Mobile Number"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              {INITIAL_DOCTORS.map((d) => (
                <option key={d.slug} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="bg-[#1B3B7B] hover:bg-[#102654] text-white px-5 py-2 rounded-xl text-xs font-semibold"
          >
            {busy ? "Admitting..." : "Confirm Admission"}
          </button>
        </form>
      )}

      {/* Wards Grid */}
      {transferFromBed && (
        <form
          onSubmit={handleTransferBed}
          className="bg-white rounded-2xl border-2 border-[#E04F5F] p-5 flex flex-wrap items-center justify-between gap-3 shadow-md"
        >
          <div className="text-xs sm:text-sm">
            <p className="font-bold text-[#102654]">
              Transfer {transferFromBed.patientName} from {transferFromBed.bedNumber}
            </p>
            <p className="text-xs text-slate-500">
              Moves patient details to selected available bed and marks {transferFromBed.bedNumber} for cleaning.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              required
              value={transferToId}
              onChange={(e) => setTransferToId(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            >
              {availableBeds.length === 0 ? (
                <option value="">No available beds</option>
              ) : (
                availableBeds.map((ab) => (
                  <option key={ab.id} value={ab.id}>
                    {ab.wardName} · {ab.bedNumber}
                  </option>
                ))
              )}
            </select>
            <button
              type="submit"
              disabled={busy || availableBeds.length === 0}
              className="px-4 py-2 rounded-xl bg-[#E04F5F] text-white text-xs font-semibold disabled:opacity-50"
            >
              Confirm Transfer
            </button>
            <button
              type="button"
              onClick={() => setTransferFromBed(null)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="space-y-6">
        {wardOrder.map((ward) => {
          const wardBeds = beds.filter((b) => b.wardName === ward);
          return (
            <div key={ward} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-[#1B3B7B]" /> {ward} ({wardBeds.length} Beds)
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {wardBeds.map((bed) => (
                  <div
                    key={bed.id}
                    className={`rounded-xl border p-3 flex flex-col justify-between gap-2 text-xs ${
                      bed.status === "occupied"
                        ? "bg-[#1B3B7B]/[0.04] border-[#1B3B7B]/40"
                        : bed.status === "cleaning"
                          ? "bg-amber-50 border-amber-200"
                          : "bg-emerald-50/50 border-emerald-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{bed.bedNumber}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          bed.status === "occupied"
                            ? "bg-[#1B3B7B] text-white"
                            : bed.status === "cleaning"
                              ? "bg-amber-200 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {bed.status}
                      </span>
                    </div>

                    {bed.status === "occupied" ? (
                      <>
                        <div>
                          <p className="font-semibold text-slate-800 truncate">{bed.patientName}</p>
                          <p className="text-[11px] text-slate-500 truncate">{bed.doctorName}</p>
                          {bed.admittedAt && (
                            <p className="text-[10px] font-bold text-[#1B3B7B] mt-0.5">
                              Day{" "}
                              {Math.max(
                                1,
                                Math.floor(
                                  (Date.now() - new Date(bed.admittedAt).getTime()) / 86400000
                                ) + 1
                              )}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => openRoundsChart(bed)}
                            className="w-full py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1"
                          >
                            <Activity className="w-3 h-3" /> Rounds / Sugar
                          </button>
                          <Link
                            href={`/hms/discharge?${new URLSearchParams({
                              name: bed.patientName,
                              phone: bed.patientPhone,
                              wardBed: bed.bedNumber,
                              doctor: bed.doctorName,
                              ...(bed.admittedAt ? { admissionDate: bed.admittedAt.slice(0, 10) } : {}),
                            }).toString()}`}
                            className="w-full py-1 rounded bg-[#1B3B7B] hover:bg-[#102654] text-[11px] font-semibold text-white inline-flex items-center justify-center gap-1"
                          >
                            <FileText className="w-3 h-3" /> Summary
                          </Link>
                          <Link
                            href={`/hms/billing?${new URLSearchParams({
                              name: bed.patientName,
                              phone: bed.patientPhone,
                              category: "IPD",
                              item: `IPD Bed Charges (${bed.wardName} · ${bed.bedNumber})`,
                              amount: bed.wardName === "AC Private" ? "2000" : "1000",
                            }).toString()}`}
                            className="w-full py-1 rounded bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[11px] font-semibold text-amber-800 inline-flex items-center justify-center gap-1"
                          >
                            <Receipt className="w-3 h-3" /> Bill
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setTransferFromBed(bed);
                              setTransferToId(availableBeds[0] ? String(availableBeds[0].id) : "");
                            }}
                            className="w-full py-1 rounded bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 inline-flex items-center justify-center gap-1"
                          >
                            <ArrowRightLeft className="w-3 h-3" /> Transfer
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleBedStatus(bed, "cleaning")}
                            className="w-full py-1 rounded bg-white border border-slate-200 hover:border-[#E04F5F] text-[11px] font-semibold text-slate-700"
                          >
                            Discharge
                          </button>
                        </div>
                      </>
                    ) : bed.status === "cleaning" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleBedStatus(bed, "available")}
                        className="w-full py-1 rounded bg-amber-100 hover:bg-amber-200 text-[11px] font-semibold text-amber-900 inline-flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" /> Mark Ready
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedBed(bed)}
                        className="w-full py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Admit
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* IPD Ward Rounds & Sugar/BP Follow-Up Drawer */}
      {chartBed && (
        <div className="bg-white rounded-2xl border-2 border-[#1B3B7B] p-5 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-heading font-bold text-sm text-[#102654] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#E04F5F]" />
                IPD Ward Rounds &amp; Sugar/BP Chart — {chartBed.bedNumber} ({chartBed.patientName})
              </h2>
              <p className="text-xs text-slate-500">
                Doctor: {chartBed.doctorName} · Phone: {chartBed.patientPhone || "—"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChartBed(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-3 py-1 rounded-lg border border-slate-200"
            >
              Close Chart
            </button>
          </div>

          <form onSubmit={handleSaveRoundLog} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <input
              type="text"
              placeholder="GRBS / Sugar (mg/dL)"
              value={logSugar}
              onChange={(e) => setLogSugar(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="BP (e.g. 130/80)"
              value={logBp}
              onChange={(e) => setLogBp(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="Pulse (/min)"
              value={logPulse}
              onChange={(e) => setLogPulse(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="Temp (°F)"
              value={logTemp}
              onChange={(e) => setLogTemp(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="SpO2 (%)"
              value={logSpo2}
              onChange={(e) => setLogSpo2(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="Next Check (e.g. 4 PM)"
              value={logNextCheck}
              onChange={(e) => setLogNextCheck(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-3 py-1.5 rounded-lg bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold disabled:opacity-50"
            >
              {busy ? "Saving..." : "+ Log Round"}
            </button>
            <input
              type="text"
              placeholder="Insulin / IV Meds Given (e.g. Inj. Human Actrapid 6U SC)"
              value={logInsulin}
              onChange={(e) => setLogInsulin(e.target.value)}
              className="col-span-2 sm:col-span-2 lg:col-span-3 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
            <input
              type="text"
              placeholder="Doctor / Nurse Round Notes..."
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              className="col-span-2 sm:col-span-2 lg:col-span-4 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
            />
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b">
                  <th className="py-2 px-3">Date &amp; Time</th>
                  <th className="py-2 px-3">GRBS / Sugar</th>
                  <th className="py-2 px-3">BP / Pulse</th>
                  <th className="py-2 px-3">Temp / SpO₂</th>
                  <th className="py-2 px-3">Insulin / IV Meds</th>
                  <th className="py-2 px-3">Notes &amp; Next Check</th>
                  <th className="py-2 px-3">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {chartLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      No ward round entries recorded yet for {chartBed.bedNumber}.
                    </td>
                  </tr>
                ) : (
                  chartLogs.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-medium text-slate-700 whitespace-nowrap">
                        {l.recordedAt
                          ? new Date(l.recordedAt).toLocaleString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </td>
                      <td className="py-2 px-3 font-bold text-[#E04F5F]">
                        {l.sugarGrbs || "—"}
                      </td>
                      <td className="py-2 px-3 text-slate-700">
                        {l.bp || "—"} {l.pulse ? `· ${l.pulse}` : ""}
                      </td>
                      <td className="py-2 px-3 text-slate-600">
                        {l.temp || "—"} {l.spo2 ? `· ${l.spo2}` : ""}
                      </td>
                      <td className="py-2 px-3 text-slate-800">{l.ivOrInsulin || "—"}</td>
                      <td className="py-2 px-3 text-slate-600">
                        {l.clinicalNotes || "—"}
                        {l.nextCheckAt && (
                          <span className="ml-2 inline-block px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-semibold text-[10px]">
                            Next: {l.nextCheckAt}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-slate-500">{l.recordedBy}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
