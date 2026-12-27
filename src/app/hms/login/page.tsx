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
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { HMS_ROLE_PRESETS, type HmsRole } from "@/lib/hms-roles";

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

export default function HmsLoginPage() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<HmsRole | null>(null);
  const [patientPhone, setPatientPhone] = useState("9876543210");

  const staffRoles = HMS_ROLE_PRESETS.filter((r) => r.role !== "patient");
  const patientPreset = HMS_ROLE_PRESETS.find((r) => r.role === "patient")!;

  const handleSelectRole = async (role: HmsRole) => {
    setLoadingRole(role);
    try {
      const { loginHmsRole } = await import("@/app/hms/actions");
      const res = await loginHmsRole(
        role,
        role === "patient" ? patientPhone : undefined
      );
      router.push(res.redirectTo);
    } finally {
      setLoadingRole(null);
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

          <h1 className="font-display text-3xl font-bold text-slate-900 mb-2">
            Welcome back
          </h1>
          <p className="text-sm text-slate-500 mb-7">
            Choose a role to enter the Gani Hospital Management System. Every role opens its dedicated workspace with live Supabase data.
          </p>

          {/* Staff Roles */}
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-3">
            Hospital Staff
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
            {staffRoles.map((item) => (
              <button
                key={item.role}
                type="button"
                disabled={loadingRole !== null}
                onClick={() => handleSelectRole(item.role)}
                className="group flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-[#1B3B7B] hover:bg-[#1B3B7B]/[0.03] text-left transition-all disabled:opacity-60"
              >
                <div className="w-9 h-9 rounded-lg bg-[#FFF0F2] text-[#E04F5F] group-hover:bg-[#1B3B7B] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                  {roleIcons[item.role]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-heading font-semibold text-sm text-slate-900 truncate">
                      {item.role === "admin"
                        ? "Administrator"
                        : item.role === "front_office"
                          ? "Front Office"
                          : item.role === "lab"
                            ? "Lab Technician"
                            : item.role === "billing"
                              ? "Billing Executive"
                              : item.role.charAt(0).toUpperCase() + item.role.slice(1)}
                    </p>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#1B3B7B] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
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
          <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-9 h-9 rounded-lg bg-[#1B3B7B]/10 text-[#1B3B7B] flex items-center justify-center shrink-0">
                  {roleIcons.patient}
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
                  disabled={loadingRole !== null}
                  onClick={() => handleSelectRole("patient")}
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
