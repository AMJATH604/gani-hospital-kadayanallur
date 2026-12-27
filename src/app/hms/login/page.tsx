"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Stethoscope,
  ClipboardList,
  HeartPulse,
  FlaskConical,
  Pill,
  Receipt,
  User,
  ArrowRight,
  Tv,
  Building2,
  BedDouble,
  Clock,
  Lock,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { HMS_ROLE_PRESETS, type HmsRole } from "@/lib/hms-roles";
import type { HmsStaffMember } from "@/lib/hms-db";

const roleIcons: Record<HmsRole, React.ReactNode> = {
  admin: <ShieldCheck className="w-5 h-5" />,
  doctor: <Stethoscope className="w-5 h-5" />,
  front_office: <ClipboardList className="w-5 h-5" />,
  nurse: <HeartPulse className="w-5 h-5" />,
  lab: <FlaskConical className="w-5 h-5" />,
  pharmacist: <Pill className="w-5 h-5" />,
  billing: <Receipt className="w-5 h-5" />,
  patient: <User className="w-5 h-5" />,
};

const ROLE_TITLES: Record<HmsRole, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  front_office: "Front Office",
  nurse: "Nurse",
  lab: "Lab Technician",
  pharmacist: "Pharmacist",
  billing: "Billing Executive",
  patient: "Patient",
};

const DEFAULT_ID_HINTS: Partial<Record<HmsRole, string>> = {
  admin: "usman",
  doctor: "baseera",
  front_office: "frontoffice",
  nurse: "nurse",
  lab: "lab",
  pharmacist: "pharmacy",
  billing: "billing",
};

export default function HmsLoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<HmsRole | null>(null);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [patientPhone, setPatientPhone] = useState("");
  const [patientUhid, setPatientUhid] = useState("");
  const [patientError, setPatientError] = useState("");
  const [loadingPatient, setLoadingPatient] = useState(false);

  const staffRoles = HMS_ROLE_PRESETS.filter((r) => r.role !== "patient");
  const patientPreset = HMS_ROLE_PRESETS.find((r) => r.role === "patient")!;

  const openRoleAuthModal = (role: HmsRole) => {
    setSelectedRole(role);
    setLoginId("");
    setPassword("");
    setError("");
    setShowPass(false);
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || selectedRole === "patient") return;
    setError("");
    setSubmitting(true);
    try {
      const { loginHmsWithCredentials } = await import(
        "@/app/hms/staff-actions"
      );
      const res = await loginHmsWithCredentials(
        loginId,
        password,
        selectedRole as HmsStaffMember["role"]
      );
      if (!res.success || !res.redirectTo) {
        setError(res.error || "Invalid Staff ID or Password.");
        return;
      }
      router.push(res.redirectTo);
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePatientPortal = async () => {
    setPatientError("");
    setLoadingPatient(true);
    try {
      const { loginPatientPortal } = await import("@/app/hms/actions");
      const res = await loginPatientPortal(patientPhone, patientUhid);
      if (!res.success || !res.redirectTo) {
        setPatientError(res.error || "Invalid Mobile Number or UHID.");
        return;
      }
      router.push(res.redirectTo);
    } catch {
      setPatientError("Unable to open Patient Portal right now.");
    } finally {
      setLoadingPatient(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Column — Role-Based Sign In */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-white">
        <div className="max-w-xl w-full mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between gap-4 mb-8">
            <Link href="/" className="flex items-center gap-3">
              <HospitalLogo className="w-10 h-10 shrink-0" />
              <div>
                <p className="font-heading font-bold text-primary-dark text-base leading-tight">
                  GANI HOSPITAL
                </p>
                <p className="text-[11px] text-muted uppercase tracking-[0.14em]">
                  Hospital Management System · Kadayanallur
                </p>
              </div>
            </Link>
            <Link
              href="/token-board"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark bg-primary-light/60 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Tv className="w-3.5 h-3.5" />
              Live TV Board
            </Link>
          </div>

          {/* Welcome */}
          <div className="mb-6">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Select your hospital role below and sign in with your Staff ID &amp; Password / PIN.
            </p>
          </div>

          {/* Hospital Staff Grid */}
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">
            Hospital Staff
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {staffRoles.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => openRoleAuthModal(item.role)}
                className="group text-left rounded-xl border border-slate-200 bg-white hover:border-[#E04F5F] hover:bg-[#FFF5F6] p-3.5 transition-all flex items-start gap-3 shadow-xs"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FFF0F2] text-[#E04F5F] group-hover:bg-[#E04F5F] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  {roleIcons[item.role]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-heading font-semibold text-sm text-slate-900">
                      {ROLE_TITLES[item.role]}
                    </p>
                    <Lock className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#E04F5F] shrink-0 transition-colors" />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Patient Portal */}
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">
            Patient Portal
          </p>
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FFF0F2] text-[#E04F5F] flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-sm text-slate-900">
                    Patient Portal
                  </p>
                  <p className="text-xs text-slate-500">
                    {patientPreset.description}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="Mobile number"
                  className="w-32 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#1B3B7B]"
                />
                <input
                  type="text"
                  value={patientUhid}
                  onChange={(e) => setPatientUhid(e.target.value)}
                  placeholder="UHID (GH-2026-0001)"
                  className="w-36 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#1B3B7B]"
                />
                <button
                  type="button"
                  disabled={loadingPatient}
                  onClick={handlePatientPortal}
                  className="inline-flex items-center gap-1.5 bg-[#E04F5F] hover:bg-[#c83e4e] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0"
                >
                  {loadingPatient ? "Checking..." : "Open Portal"} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {patientError && (
              <p className="text-xs font-semibold text-[#E04F5F]">{patientError}</p>
            )}
          </div>
        </div>

        <p className="max-w-xl w-full mx-auto mt-8 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>Gani Hospital · Maternity, Child Care &amp; Multi-Specialty</span>
          <Link href="/" className="text-[#1B3B7B] hover:underline font-medium">
            ← Back to Public Website
          </Link>
        </p>
      </div>

      {/* Right Column — Branded Navy Showcase */}
      <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#102654] via-[#1B3B7B] to-[#15316F] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#E04F5F]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-semibold text-white/90">
            <span className="w-2 h-2 rounded-full bg-[#E04F5F]" />
            Where Every Birth is a Blessing
          </span>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="font-display text-4xl font-bold leading-tight">
            One platform for the{" "}
            <span className="text-[#FF9AA6]">whole hospital.</span>
          </h2>
          <p className="text-white/75 text-base leading-relaxed max-w-md">
            OPD token queues, waiting-room TV boards, nursing vitals, digital prescriptions, and patient portals — connected directly to Gani Hospital&apos;s live database.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
            <div>
              <p className="font-display text-2xl font-bold">9</p>
              <p className="text-xs text-white/70 flex items-center gap-1 mt-0.5">
                <Stethoscope className="w-3.5 h-3.5" /> Doctors
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">30</p>
              <p className="text-xs text-white/70 flex items-center gap-1 mt-0.5">
                <BedDouble className="w-3.5 h-3.5" /> Beds
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold">24/7</p>
              <p className="text-xs text-white/70 flex items-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5" /> Emergency
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-white/60">
          <Building2 className="w-4 h-4" />
          <span>Main Bazaar Road, Kadayanallur · Tenkasi District</span>
        </div>
      </div>

      {/* Role Authentication Modal */}
      {selectedRole && selectedRole !== "patient" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#102654] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 text-[#FF9AA6] flex items-center justify-center">
                  {roleIcons[selectedRole]}
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    {ROLE_TITLES[selectedRole]} Sign In
                  </p>
                  <p className="text-[11px] text-blue-200">
                    Gani Hospital HMS · Role Verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="p-1 text-white/70 hover:text-white rounded-lg"
                aria-label="Close sign-in modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStaffLogin} className="p-6 space-y-4">
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-[#E04F5F]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Staff ID / Username
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder={`e.g. ${DEFAULT_ID_HINTS[selectedRole] || "staffid"}`}
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password / PIN
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter password or PIN"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRole(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 bg-[#E04F5F] hover:bg-[#c83e4e] text-white px-5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {submitting ? "Verifying..." : "Verify & Open"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
