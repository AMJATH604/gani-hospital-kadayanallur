"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FlaskConical,
  Scan,
  Plus,
  CheckCircle2,
  Clock,
  Search,
  Send,
  Trash2,
  Receipt,
  Printer,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import type { HmsLabReport } from "@/lib/hms-db";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import { INITIAL_DOCTORS } from "@/lib/constants";

interface Props {
  initialReports: HmsLabReport[];
}

export default function LabRadiologyClient({ initialReports }: Props) {
  const router = useRouter();
  const [reports, setReports] = useState<HmsLabReport[]>(initialReports);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "ready">("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  // Order form state
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [testName, setTestName] = useState("");
  const [category, setCategory] = useState<"lab" | "radiology">("lab");
  const [orderedBy, setOrderedBy] = useState<string>(INITIAL_DOCTORS[0]?.name ?? "Dr. Baseera Banu");

  // Draft result text per report id
  const [resultDrafts, setResultDrafts] = useState<Record<number, string>>({});
  const [selectedPrintReport, setSelectedPrintReport] = useState<HmsLabReport | null>(null);

  const filtered = reports.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.patientName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.testName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = reports.filter((r) => r.status === "pending").length;
  const readyCount = reports.filter((r) => r.status === "ready").length;

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!patientName.trim() || !phone.trim() || !testName.trim()) return;
    setCreating(true);
    try {
      const { createLabOrder, getHmsLabReports } = await import(
        "@/app/hms/phase3-actions"
      );
      await createLabOrder({
        patientName: patientName.trim(),
        phone: phone.trim(),
        testName: testName.trim(),
        category,
        orderedBy,
      });
      const fresh = await getHmsLabReports();
      setReports(fresh);
      setPatientName("");
      setPhone("");
      setTestName("");
      router.refresh();
    } finally {
      setCreating(false);
    }
  }

  async function handlePublish(id: number) {
    const summary = (resultDrafts[id] ?? "").trim();
    if (!summary) return;
    setBusyId(id);
    try {
      const { publishLabResult, getHmsLabReports } = await import(
        "@/app/hms/phase3-actions"
      );
      await publishLabResult(id, summary);
      const fresh = await getHmsLabReports();
      setReports(fresh);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteReport(item: HmsLabReport) {
    if (!window.confirm(`Delete lab order "${item.testName}" for ${item.patientName}?`)) return;
    setBusyId(item.id);
    try {
      const { deleteLabReport, getHmsLabReports } = await import(
        "@/app/hms/phase3-actions"
      );
      await deleteLabReport(item.id);
      const fresh = await getHmsLabReports();
      setReports(fresh);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102654]">
            Laboratory & Radiology Worklist
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Order diagnostic tests, enter findings, and publish results directly to the Patient Portal.
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            {pendingCount} Pending
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {readyCount} Ready
          </span>
        </div>
      </div>

      {/* Create Order Form */}
      <form
        onSubmit={handleCreateOrder}
        className="print:hidden bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#1B3B7B]/10 text-[#1B3B7B] flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[#102654] uppercase tracking-wider">
            New Lab / Scan Order
          </h2>
        </div>

        <div className="mb-3">
          <PatientLookupBar
            onSelect={(p) => {
              setPatientName(p.fullName);
              setPhone(p.phone);
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Patient Name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="tel"
            required
            placeholder="Phone (10 digits)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="text"
            required
            placeholder="Test / Scan Name (e.g. CBC, Anomaly Scan)"
            value={testName}
            onChange={(e) => setTestName(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "lab" | "radiology")}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          >
            <option value="lab">Laboratory</option>
            <option value="radiology">Radiology / USG</option>
          </select>
          <select
            value={orderedBy}
            onChange={(e) => setOrderedBy(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          >
            {INITIAL_DOCTORS.map((d) => (
              <option key={d.slug} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B7B] hover:bg-[#102654] text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {creating ? "Creating Order..." : "Create Diagnostic Order"}
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
          {(["all", "pending", "ready"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                filterStatus === tab
                  ? "bg-[#1B3B7B] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search patient, phone, or test..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
        </div>
      </div>

      {/* Worklist Table */}
      <div className="print:hidden bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Patient</th>
                <th className="py-3.5 px-4">Test / Scan</th>
                <th className="py-3.5 px-4">Ordered By</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 min-w-[280px]">Result Summary & Publish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    No diagnostic orders match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#102654]">
                        {item.patientName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.phone}
                        {item.createdAt &&
                          ` · ${new Date(item.createdAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">
                        {item.testName}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                          item.category === "radiology"
                            ? "bg-purple-50 text-purple-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {item.category === "radiology" ? (
                          <Scan className="w-3 h-3" />
                        ) : (
                          <FlaskConical className="w-3 h-3" />
                        )}
                        {item.category === "radiology" ? "Radiology" : "Lab"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.orderedBy}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.status === "ready" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          {item.status === "ready" ? (
                            <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                              {item.resultSummary}
                            </p>
                          ) : (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Enter clinical result summary..."
                                value={resultDrafts[item.id] ?? ""}
                                onChange={(e) =>
                                  setResultDrafts((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
                              />
                              <button
                                type="button"
                                disabled={
                                  busyId === item.id ||
                                  !(resultDrafts[item.id] ?? "").trim()
                                }
                                onClick={() => handlePublish(item.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E04F5F] hover:bg-[#c93e4e] text-white text-xs font-semibold transition-colors disabled:opacity-40"
                              >
                                <Send className="w-3 h-3" />
                                {busyId === item.id ? "Saving..." : "Publish"}
                              </button>
                            </div>
                          )}
                        </div>
                        <Link
                          href={`/hms/billing?${new URLSearchParams({
                            name: item.patientName,
                            phone: item.phone,
                            category: "Scan/Lab",
                            item: item.testName,
                            amount: item.category === "radiology" ? "800" : "350",
                          }).toString()}`}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#1B3B7B]/10 hover:bg-[#1B3B7B] text-[#1B3B7B] hover:text-white text-[11px] font-semibold"
                          title="Send to Billing"
                        >
                          <Receipt className="w-3 h-3" /> Bill
                        </Link>
                        {item.status === "ready" && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPrintReport(item);
                              setTimeout(() => window.print(), 100);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 hover:border-[#1B3B7B] text-slate-700 text-[11px] font-semibold"
                            title="Print Official Lab Report"
                          >
                            <Printer className="w-3 h-3" /> Print
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDeleteReport(item)}
                          className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E04F5F] disabled:opacity-40"
                          title="Delete Order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Official Medical Lab / Radiology Report */}
      {selectedPrintReport && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 print:border-0 print:p-0 text-slate-900">
          <div className="flex flex-wrap items-start justify-between border-b-2 border-[#1B3B7B] pb-4 gap-4">
            <div className="flex items-center gap-3.5">
              <HospitalLogo className="w-12 h-12 shrink-0" />
              <div>
                <h2 className="font-sans text-xl font-bold tracking-tight text-[#1B3B7B]">
                  GANI HOSPITAL — DIAGNOSTICS &amp; LAB REPORT
                </h2>
                <p className="text-xs font-semibold text-slate-700">
                  Clinical Laboratory &amp; Ultrasound / Radiology Department
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 · Ph: 04633 - 299300
                </p>
              </div>
            </div>
            <div className="text-right text-xs">
              <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-700 text-white font-bold uppercase mb-1">
                Verified Report
              </span>
              <p className="font-semibold text-slate-700">
                {selectedPrintReport.createdAt
                  ? new Date(selectedPrintReport.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm">
            <div>
              <span className="text-slate-600">Patient Name:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.patientName}</strong>
            </div>
            <div>
              <span className="text-slate-600">Mobile:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.phone}</strong>
            </div>
            <div>
              <span className="text-slate-600">Investigation:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.testName}</strong>
            </div>
            <div>
              <span className="text-slate-600">Referred By:</span>{" "}
              <strong className="text-slate-900">{selectedPrintReport.orderedBy}</strong>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1B3B7B]">
              Clinical Findings / Result Summary
            </p>
            <p className="text-base leading-relaxed font-medium text-slate-900 whitespace-pre-wrap">
              {selectedPrintReport.resultSummary}
            </p>
          </div>

          <div className="flex items-end justify-between pt-8 text-xs text-slate-600">
            <p>Note: Correlate clinically with treating physician.</p>
            <div className="text-center border-t border-slate-300 pt-1.5 px-5">
              <p className="font-semibold text-slate-800">Lab / Radiology In-Charge</p>
              <p>Gani Hospital Diagnostics</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
