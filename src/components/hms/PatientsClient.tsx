"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, UserPlus, CheckCircle2, ArrowRight, Trash2 } from "lucide-react";
import type { HmsPatient } from "@/lib/hms-db";

export default function PatientsClient({
  initialPatients,
  isAdmin = false,
}: {
  initialPatients: HmsPatient[];
  isAdmin?: boolean;
}) {
  const [patients, setPatients] = useState<HmsPatient[]>(initialPatients);
  const [search, setSearch] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("female");
  const [bloodGroup, setBloodGroup] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lastRegisteredUrl, setLastRegisteredUrl] = useState<string | null>(null);

  const handleSearch = async (q: string) => {
    setSearch(q);
    const { getHmsPatients } = await import("@/app/hms/phase2-actions");
    const rows = await getHmsPatients(q);
    setPatients(rows);
  };

  const handleDeletePatient = async (p: HmsPatient) => {
    if (!window.confirm(`Delete patient ${p.fullName} (${p.uhid})?`)) return;
    const { deleteHmsPatient, getHmsPatients } = await import(
      "@/app/hms/phase2-actions"
    );
    const res = await deleteHmsPatient(p.id);
    if (res.success) {
      setToast(`Deleted patient ${p.fullName} (${p.uhid})`);
      setPatients(await getHmsPatients(search));
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setSaving(true);
    setToast(null);
    try {
      const { registerHmsPatient, getHmsPatients } = await import(
        "@/app/hms/phase2-actions"
      );
      const res = await registerHmsPatient({
        fullName,
        phone,
        age: age ? parseInt(age, 10) : undefined,
        gender,
        bloodGroup,
        address,
      });
      if (res.success) {
        const params = new URLSearchParams({
          name: fullName.trim(),
          phone: phone.trim(),
          ...(age ? { age } : {}),
          ...(gender ? { gender } : {}),
        });
        setLastRegisteredUrl(`/hms/front-office?${params.toString()}`);
        setToast(`Registered ${fullName} with UHID ${res.uhid}`);
        setFullName("");
        setPhone("");
        setAge("");
        setBloodGroup("");
        setAddress("");
        setPatients(await getHmsPatients(search));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Patient EMR &amp; UHID Registry
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Register new hospital patients with unique UHID (GH-YYYY-XXXX) and search records.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toast}</span>
          </div>
          {lastRegisteredUrl && (
            <Link
              href={lastRegisteredUrl}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold transition-colors"
            >
              Issue OPD Token <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleRegister}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit"
        >
          <h2 className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#E04F5F]" /> New Patient Registration
          </h2>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
            />
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="px-2 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
            <input
              type="text"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              placeholder="Blood (O+)"
              className="px-2.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
            />
          </div>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Address / Town (e.g., Kadayanallur)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#1B3B7B] hover:bg-[#102654] text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            {saving ? "Registering..." : "Register & Generate UHID"}
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading font-semibold text-sm text-slate-900">
              Registered Patients ({patients.length})
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search name, phone, UHID..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1B3B7B]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">UHID</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Age / Gender</th>
                  <th className="py-3 px-4">Blood</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4 text-right">OPD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => {
                  const opdParams = new URLSearchParams({
                    patientId: String(p.id),
                    name: p.fullName,
                    phone: p.phone,
                    ...(p.age ? { age: String(p.age) } : {}),
                    ...(p.gender ? { gender: p.gender } : {}),
                  });
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono font-bold text-[#1B3B7B] text-xs">
                        {p.uhid}
                        {p.createdAt && (
                          <span className="block font-sans font-normal text-[10px] text-slate-400 mt-0.5">
                            {new Date(p.createdAt).toLocaleDateString("en-IN", {
                              timeZone: "Asia/Kolkata",
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{p.fullName}</p>
                        <p className="text-[11px] text-slate-400">{p.phone}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-600 capitalize">
                        {p.age || "—"}y · {p.gender || "—"}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#E04F5F]">
                        {p.bloodGroup || "—"}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{p.address || "—"}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                        <Link
                          href={`/hms/front-office?${opdParams.toString()}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B3B7B]/10 hover:bg-[#1B3B7B] text-[#1B3B7B] hover:text-white text-xs font-semibold transition-colors"
                        >
                          OPD Token <ArrowRight className="w-3 h-3" />
                        </Link>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDeletePatient(p)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E04F5F] text-xs font-semibold transition-colors"
                            title="Delete UHID Patient"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
