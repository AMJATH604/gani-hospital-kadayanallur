"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  ArrowRight,
  Tv,
  Building2,
  BedDouble,
  Clock,
  Stethoscope,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";

const INITIAL_ACCOUNTS = [
  { label: "Administrator (Dr. Usman)", id: "usman", pass: "Gani@2026" },
  { label: "Doctor (Dr. Baseera)", id: "baseera", pass: "Gani@2026" },
  { label: "Front Office", id: "frontoffice", pass: "1234" },
  { label: "Nurse Station", id: "nurse", pass: "1234" },
  { label: "Lab Technician", id: "lab", pass: "1234" },
  { label: "Pharmacist", id: "pharmacy", pass: "1234" },
  { label: "Billing Executive", id: "billing", pass: "1234" },
];

export default function HmsLoginPage() {
  const router = useRouter();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [patientPhone, setPatientPhone] = useState("9876543210");
  const [loadingPatient, setLoadingPatient] = useState(false);

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { loginHmsWithCredentials } = await import(
        "@/app/hms/staff-actions"
      );
      const res = await loginHmsWithCredentials(loginId, password);
      if (!res.success || !res.redirectTo) {
        setError(res.error || "Invalid credentials.");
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
    setLoadingPatient(true);
    try {
      const { loginHmsRole } = await import("@/app/hms/actions");
      const res = await loginHmsRole("patient", patientPhone);
      router.push(res.redirectTo);
    } finally {
      setLoadingPatient(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Column — Staff Sign In */}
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

          {/* Title */}
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E04F5F] mb-2">
              <Lock className="w-3.5 h-3.5" />
              Staff &amp; Doctor Portal
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Sign in to Gani HMS
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Enter your Staff ID and Password / PIN assigned by Hospital Management.
            </p>
          </div>

          {/* Staff Login Form */}
          <form
            onSubmit={handleStaffLogin}
            className="rounded-2xl border border-slate-200 bg-slate-50/50 p-6 space-y-4"
          >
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
                autoComplete="username"
                placeholder="e.g. usman, baseera, frontoffice"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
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
                  placeholder="Enter your password or PIN"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#1B3B7B] hover:bg-[#102654] text-white py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {submitting ? "Signing in..." : "Sign In to Workspace"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Fill Helper for Initial Setup */}
          <details className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
            <summary className="cursor-pointer font-semibold text-slate-700 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#1B3B7B]" />
              Initial Setup Accounts (Management can change in Staff &amp; Access)
            </summary>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INITIAL_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setLoginId(acc.id);
                    setPassword(acc.pass);
                    setError("");
                  }}
                  className="text-left px-3 py-2 rounded-lg border border-slate-200 hover:border-[#1B3B7B] hover:bg-blue-50/40 transition-colors"
                >
                  <p className="font-semibold text-[#102654]">{acc.label}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    ID: {acc.id} · Pass: {acc.pass}
                  </p>
                </button>
              ))}
            </div>
          </details>

          {/* Patient Portal Card */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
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
                    View appointments, prescriptions &amp; lab reports
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="Mobile number"
                  className="w-36 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-[#1B3B7B]"
                />
                <button
                  type="button"
                  disabled={loadingPatient}
                  onClick={handlePatientPortal}
                  className="inline-flex items-center gap-1.5 bg-[#E04F5F] hover:bg-[#c83e4e] text-white px-4 py-2 rounded-lg text-xs font-semibold transition-colors shrink-0"
                >
                  Open Portal <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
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
    </div>
  );
}
