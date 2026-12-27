"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserPlus,
  ShieldCheck,
  KeyRound,
  UserCheck,
  UserX,
} from "lucide-react";
import type { HmsStaffMember } from "@/lib/hms-db";
import { INITIAL_DOCTORS } from "@/lib/constants";

interface Props {
  initialStaff: HmsStaffMember[];
  currentStaffId?: number;
}

const ROLE_LABELS: Record<HmsStaffMember["role"], string> = {
  admin: "Administrator (Management)",
  doctor: "Doctor",
  front_office: "Front Office",
  nurse: "Nurse",
  lab: "Lab Technician",
  pharmacist: "Pharmacist",
  billing: "Billing Executive",
};

export default function StaffManagementClient({
  initialStaff,
  currentStaffId,
}: Props) {
  const router = useRouter();
  const [staff, setStaff] = useState<HmsStaffMember[]>(initialStaff);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Add form
  const [fullName, setFullName] = useState("");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<HmsStaffMember["role"]>("front_office");
  const [subtitle, setSubtitle] = useState("");
  const [doctorSlug, setDoctorSlug] = useState<string>(
    INITIAL_DOCTORS[0]?.slug ?? ""
  );

  // Reset password drafts
  const [pinDrafts, setPinDrafts] = useState<Record<number, string>>({});

  async function refreshList() {
    const { getHmsStaffList } = await import("@/app/hms/staff-actions");
    const fresh = await getHmsStaffList();
    setStaff(fresh);
    router.refresh();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setCreating(true);
    try {
      const { createHmsStaff } = await import("@/app/hms/staff-actions");
      const res = await createHmsStaff({
        fullName,
        loginId,
        password,
        role,
        subtitle,
        doctorSlug: role === "doctor" ? doctorSlug : "",
      });
      if (!res.success) {
        setError(res.error || "Could not add staff.");
        return;
      }
      setFullName("");
      setLoginId("");
      setPassword("");
      setSubtitle("");
      setNotice("Staff account created.");
      await refreshList();
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(member: HmsStaffMember) {
    setError("");
    setNotice("");
    setBusyId(member.id);
    try {
      const { toggleHmsStaffActive } = await import("@/app/hms/staff-actions");
      const res = await toggleHmsStaffActive(member.id, !member.isActive);
      if (!res.success) {
        setError(res.error || "Could not update status.");
        return;
      }
      setNotice(
        `${member.fullName} ${!member.isActive ? "reactivated" : "deactivated"}.`
      );
      await refreshList();
    } finally {
      setBusyId(null);
    }
  }

  async function handleResetPassword(member: HmsStaffMember) {
    const nextPin = (pinDrafts[member.id] ?? "").trim();
    if (nextPin.length < 4) {
      setError("New Password / PIN must be at least 4 characters.");
      return;
    }
    setError("");
    setNotice("");
    setBusyId(member.id);
    try {
      const { resetHmsStaffPassword } = await import(
        "@/app/hms/staff-actions"
      );
      const res = await resetHmsStaffPassword(member.id, nextPin);
      if (!res.success) {
        setError(res.error || "Could not reset password.");
        return;
      }
      setPinDrafts((prev) => ({ ...prev, [member.id]: "" }));
      setNotice(`Password / PIN updated for ${member.fullName}.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102654]">
            Staff &amp; Role Access Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Add new staff, reset PINs, or deactivate former employees while preserving all hospital history.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-[#1B3B7B] border border-blue-200 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          {staff.filter((s) => s.isActive).length} Active Accounts
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-[#E04F5F] text-xs font-semibold px-4 py-3 rounded-xl">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-4 py-3 rounded-xl">
          {notice}
        </div>
      )}

      {/* Add Staff Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#1B3B7B]/10 text-[#1B3B7B] flex items-center justify-center">
            <UserPlus className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[#102654] uppercase tracking-wider">
            Add New Staff Member
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Full Name (e.g. Priya S.)"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="text"
            required
            placeholder="Login ID / Phone (no spaces)"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="text"
            required
            minLength={4}
            placeholder="Password or 4+ digit PIN"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as HmsStaffMember["role"])}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          >
            <option value="front_office">Front Office</option>
            <option value="nurse">Nurse</option>
            <option value="doctor">Doctor</option>
            <option value="lab">Lab Technician</option>
            <option value="pharmacist">Pharmacist</option>
            <option value="billing">Billing Executive</option>
            <option value="admin">Administrator</option>
          </select>
          {role === "doctor" ? (
            <select
              value={doctorSlug}
              onChange={(e) => setDoctorSlug(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
            >
              {INITIAL_DOCTORS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              placeholder="Title / Shift (optional)"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
            />
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B7B] hover:bg-[#102654] text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            {creating ? "Creating..." : "Create Staff Account"}
          </button>
        </div>
      </form>

      {/* Staff List Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Login ID</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Reset PIN / Password</th>
                <th className="py-3.5 px-4 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staff.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#102654]">
                      {m.fullName}
                    </div>
                    <div className="text-xs text-slate-500">{m.subtitle}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                    {m.loginId}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                    {ROLE_LABELS[m.role]}
                  </td>
                  <td className="py-3.5 px-4">
                    {m.isActive ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <UserCheck className="w-3.5 h-3.5" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                        <UserX className="w-3.5 h-3.5" />
                        Deactivated
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="New PIN/Pass"
                        value={pinDrafts[m.id] ?? ""}
                        onChange={(e) =>
                          setPinDrafts((prev) => ({
                            ...prev,
                            [m.id]: e.target.value,
                          }))
                        }
                        className="w-32 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B3B7B]"
                      />
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleResetPassword(m)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold disabled:opacity-40"
                      >
                        <KeyRound className="w-3 h-3" />
                        Reset
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      disabled={busyId === m.id || currentStaffId === m.id}
                      onClick={() => handleToggleActive(m)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 ${
                        m.isActive
                          ? "bg-rose-50 hover:bg-rose-100 text-[#E04F5F]"
                          : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {m.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
