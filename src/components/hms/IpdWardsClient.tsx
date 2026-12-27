"use client";

import { useState } from "react";
import Link from "next/link";
import { BedDouble, CheckCircle2, Sparkles, FileText } from "lucide-react";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import type { HmsBed } from "@/lib/hms-db";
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
                        </div>
                        <div className="space-y-1">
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
    </div>
  );
}
