"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, AlertTriangle, CheckCircle2, UserCheck, RefreshCw, Search, Trash2, XCircle, Receipt, Printer } from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { INITIAL_DOCTORS } from "@/lib/constants";
import type { HmsOpdToken } from "@/lib/hms-db";

interface WebsiteAppt {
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
}

export default function FrontOfficeClient({
  initialTokens,
  websiteAppointments,
  prefill,
}: {
  initialTokens: HmsOpdToken[];
  websiteAppointments: WebsiteAppt[];
  prefill?: {
    patientId?: number;
    name?: string;
    phone?: string;
    age?: string;
    gender?: string;
  };
}) {
  const [tokens, setTokens] = useState<HmsOpdToken[]>(initialTokens);
  const [patientId, setPatientId] = useState<number | undefined>(prefill?.patientId);
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);
  const [patientName, setPatientName] = useState(prefill?.name || "");
  const [phone, setPhone] = useState(prefill?.phone || "");
  const [age, setAge] = useState(prefill?.age || "");
  const [gender, setGender] = useState(prefill?.gender || "female");
  const [doctorSlug, setDoctorSlug] = useState<string>(INITIAL_DOCTORS[0].slug);
  const [isEmergency, setIsEmergency] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [printToken, setPrintToken] = useState<HmsOpdToken | null>(null);

  const handleLookupUhid = async () => {
    if (!lookupQuery.trim()) return;
    setLookupMsg(null);
    const { lookupPatientForOpd } = await import("@/app/hms/actions");
    const res = await lookupPatientForOpd(lookupQuery);
    if (res.found && res.patient) {
      setPatientId(res.patient.id);
      setPatientName(res.patient.fullName);
      setPhone(res.patient.phone);
      setAge(res.patient.age ? String(res.patient.age) : "");
      setGender(res.patient.gender || "female");
      setLookupMsg(`Loaded ${res.patient.uhid} · ${res.patient.fullName}`);
    } else {
      setPatientId(undefined);
      setLookupMsg("No registered UHID found — a new UHID will be created automatically.");
    }
  };

  const refreshTokens = async () => {
    const { getTodayOpdTokens } = await import("@/app/hms/actions");
    const fresh = await getTodayOpdTokens();
    setTokens(fresh);
  };

  const handleDeleteToken = async (t: HmsOpdToken) => {
    if (!window.confirm(`Delete OPD token ${t.tokenCode} (${t.patientName})?`)) return;
    const { deleteOpdToken } = await import("@/app/hms/actions");
    const res = await deleteOpdToken(t.id);
    if (res.success) {
      setToast(`Deleted token ${t.tokenCode}`);
      await refreshTokens();
    }
  };

  const handleCancelWebsiteAppt = async (a: WebsiteAppt) => {
    if (!window.confirm(`Cancel appointment for ${a.patientName} (${a.timeSlot})?`)) return;
    const { cancelWebsiteAppointment } = await import("@/app/hms/actions");
    const res = await cancelWebsiteAppointment(a.id);
    if (res.success) {
      setToast(`Cancelled appointment for ${a.patientName}`);
      window.location.reload();
    }
  };

  const handleIssueWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !phone.trim()) return;
    setSubmitting(true);
    setToast(null);
    try {
      const { issueOpdToken } = await import("@/app/hms/actions");
      const res = await issueOpdToken({
        patientId,
        patientName,
        phone,
        age: age ? parseInt(age, 10) : undefined,
        gender,
        doctorSlug,
        isEmergency,
      });
      if (res.success && res.token) {
        setToast(`Token ${res.token.tokenCode} issued for ${res.token.patientName} (${res.token.roomLabel})`);
        setPatientId(undefined);
        setLookupQuery("");
        setLookupMsg(null);
        setPatientName("");
        setPhone("");
        setAge("");
        setIsEmergency(false);
        await refreshTokens();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckInAppt = async (appt: WebsiteAppt) => {
    setSubmitting(true);
    setToast(null);
    try {
      const { issueOpdToken } = await import("@/app/hms/actions");
      const res = await issueOpdToken({
        patientName: appt.patientName,
        phone: appt.phone,
        age: appt.age || undefined,
        gender: appt.gender || undefined,
        doctorSlug: appt.doctorSlug,
        appointmentId: appt.id,
      });
      if (res.success && res.token) {
        setToast(`Checked in ${appt.patientName} → Token ${res.token.tokenCode}`);
        await refreshTokens();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatus = async (tokenId: number, status: HmsOpdToken["status"]) => {
    const { updateTokenStatus } = await import("@/app/hms/actions");
    await updateTokenStatus(tokenId, status);
    await refreshTokens();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Front Office &amp; OPD Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Register walk-in / emergency patients, check in website bookings, and manage live tokens.
          </p>
        </div>
        <button
          type="button"
          onClick={refreshTokens}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B7B] bg-white border border-slate-200 px-3 py-2 rounded-xl hover:border-[#1B3B7B]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Queue
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="print:hidden grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Walk-in Token Form */}
        <form
          onSubmit={handleIssueWalkIn}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
        >
          <h2 className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#E04F5F]" /> Issue Walk-In / Emergency Token
          </h2>

          {/* Quick UHID / Phone Lookup */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Returning Patient? Lookup UHID or Phone
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="e.g. GH-2026-0001 or 9876543210"
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#1B3B7B]"
              />
              <button
                type="button"
                onClick={handleLookupUhid}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] text-white text-xs font-semibold hover:bg-[#102654]"
              >
                <Search className="w-3.5 h-3.5" /> Find
              </button>
            </div>
            {lookupMsg && (
              <p className="text-[11px] font-medium text-[#1B3B7B]">{lookupMsg}</p>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Patient Name *
              </label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="28"
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                  >
                    <option value="female">F</option>
                    <option value="male">M</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Doctor &amp; Specialty *
              </label>
              <select
                value={doctorSlug}
                onChange={(e) => setDoctorSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
              >
                {INITIAL_DOCTORS.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isEmergency}
                onChange={(e) => setIsEmergency(e.target.checked)}
                className="rounded"
              />
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Emergency Priority (Moves to top of queue)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#1B3B7B] hover:bg-[#102654] disabled:opacity-60 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            {submitting ? "Issuing..." : "Generate OPD Token"}
          </button>
        </form>

        {/* Online Appointments to Check-In */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-heading font-semibold text-sm text-slate-900">
              Online Website Bookings (Ready for Check-In)
            </h2>
            <p className="text-xs text-slate-500">
              Appointments submitted via /book-appointment
            </p>
          </div>
          <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
            {websiteAppointments.length === 0 ? (
              <p className="p-6 text-xs text-slate-400 text-center">
                No pending online appointments yet.
              </p>
            ) : (
              websiteAppointments.map((a) => {
                const alreadyCheckedIn = tokens.some((t) => t.appointmentId === a.id);
                return (
                  <div key={a.id} className="px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {a.patientName}{" "}
                        <span className="text-xs font-normal text-slate-400">· {a.phone}</span>
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {a.doctorName} · {a.appointmentDate} ({a.timeSlot})
                      </p>
                    </div>
                    {alreadyCheckedIn ? (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg shrink-0">
                        Checked In
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleCheckInAppt(a)}
                          className="inline-flex items-center gap-1 bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Check In
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleCancelWebsiteAppt(a)}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-[#E04F5F] text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors"
                          title="Cancel Appointment"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Live Token Queue Table */}
      <div className="print:hidden bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="font-heading font-semibold text-sm text-slate-900">
            Today&apos;s OPD Token Queue ({tokens.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Token</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Doctor &amp; Room</th>
                <th className="py-3 px-4">Vitals</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tokens.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-[#1B3B7B] tabular-nums">
                    {t.tokenCode}
                    {t.isEmergency && (
                      <span className="ml-1.5 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">
                        EMG
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{t.patientName}</p>
                    <p className="text-[11px] text-slate-400">
                      {t.phone}
                      {t.createdAt &&
                        ` · ${new Date(t.createdAt).toLocaleTimeString("en-IN", {
                          timeZone: "Asia/Kolkata",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {t.doctorName}
                    <span className="block text-[11px] text-slate-400">
                      {t.roomLabel} · {t.departmentName}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500">
                    {t.vitals?.bp ? `BP ${t.vitals.bp}` : "Pending"}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        t.status === "in_consultation"
                          ? "bg-emerald-100 text-emerald-700"
                          : t.status === "waiting"
                            ? "bg-amber-100 text-amber-700"
                            : t.status === "completed"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {t.status !== "in_consultation" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(t.id, "in_consultation")}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      >
                        Call In
                      </button>
                    )}
                    {t.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(t.id, "completed")}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200"
                      >
                        Complete
                      </button>
                    )}
                    {t.status === "waiting" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(t.id, "skipped")}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded bg-amber-50 text-amber-700 hover:bg-amber-100"
                      >
                        Skip
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPrintToken(t);
                        setTimeout(() => window.print(), 100);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 hover:border-[#1B3B7B] text-slate-700"
                      title="Print OPD Token Slip"
                    >
                      <Printer className="w-3 h-3" /> Slip
                    </button>
                    <Link
                      href={`/hms/billing?${new URLSearchParams({
                        name: t.patientName,
                        phone: t.phone,
                        category: "OPD",
                        item: `OPD Consultation (${t.doctorName})`,
                        amount: "300",
                      }).toString()}`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded bg-[#1B3B7B]/10 text-[#1B3B7B] hover:bg-[#1B3B7B] hover:text-white"
                      title="Send to Billing"
                    >
                      <Receipt className="w-3 h-3" /> Bill
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteToken(t)}
                      className="inline-flex items-center text-[11px] font-semibold px-2 py-1 rounded bg-rose-50 text-[#E04F5F] hover:bg-rose-100"
                      title="Delete Token"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable OPD Token Slip */}
      {printToken && (
        <div className="hidden print:block max-w-sm mx-auto border-2 border-[#1B3B7B] rounded-2xl p-6 text-slate-900 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
            <HospitalLogo className="w-10 h-10 shrink-0" />
            <div>
              <h2 className="font-sans text-base font-bold text-[#1B3B7B]">GANI HOSPITAL</h2>
              <p className="text-[11px] text-slate-600">Kadayanallur · Ph: 7695858677 / 04633-299300</p>
            </div>
          </div>
          <div className="text-center py-2 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">OPD Token Number</p>
            <p className="text-4xl font-bold text-[#1B3B7B] mt-1">{printToken.tokenCode}</p>
            <p className="text-xs font-bold text-[#E04F5F] mt-1">Room: {printToken.roomLabel}</p>
          </div>
          <div className="space-y-1.5 text-sm">
            <p><strong>Patient:</strong> {printToken.patientName}</p>
            <p><strong>Mobile:</strong> {printToken.phone}</p>
            <p><strong>Doctor:</strong> {printToken.doctorName}</p>
            <p><strong>Department:</strong> {printToken.departmentName}</p>
            {printToken.createdAt && (
              <p className="text-xs text-slate-600 pt-1">
                Issued: {new Date(printToken.createdAt).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
