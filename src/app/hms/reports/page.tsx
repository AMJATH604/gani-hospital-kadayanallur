import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Banknote,
  Smartphone,
  CreditCard,
  Users,
  BedDouble,
  Stethoscope,
  TrendingUp,
} from "lucide-react";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens } from "@/app/hms/actions";
import { getHmsInvoices, getHmsBeds } from "@/app/hms/phase2-actions";
import { getHmsLabReports, getHmsPharmacyItems } from "@/app/hms/phase3-actions";
import { INITIAL_DOCTORS } from "@/lib/constants";
import HmsShell from "@/components/hms/HmsShell";
import HospitalLogo from "@/components/shared/HospitalLogo";
import PrintButton from "@/components/hms/PrintButton";
import ExportMisCsvButton from "@/components/hms/ExportMisCsvButton";

export const dynamic = "force-dynamic";

function toIstDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() + 5.5 * 3600000).toISOString().split("T")[0];
}

export default async function HmsReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const [allInvoices, tokens, beds, labReports, pharmacyItems, sp] = await Promise.all([
    getHmsInvoices(),
    getTodayOpdTokens(),
    getHmsBeds(),
    getHmsLabReports(),
    getHmsPharmacyItems(),
    searchParams,
  ]);

  const fromDate = sp.from?.trim() || "";
  const toDate = sp.to?.trim() || "";

  const invoices = allInvoices.filter((inv) => {
    const d = toIstDate(inv.createdAt);
    if (!d) return !fromDate && !toDate;
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  });

  const cashTotal = invoices
    .filter((i) => i.paymentMode === "cash")
    .reduce((sum, i) => sum + i.advancePaid, 0);
  const upiTotal = invoices
    .filter((i) => i.paymentMode === "upi")
    .reduce((sum, i) => sum + i.advancePaid, 0);
  const cardTotal = invoices
    .filter((i) => i.paymentMode === "card")
    .reduce((sum, i) => sum + i.advancePaid, 0);
  const grandCollected = cashTotal + upiTotal + cardTotal;
  const totalBilled = invoices.reduce((sum, i) => sum + i.totalAmount, 0);
  const pendingBalance = Math.max(0, totalBilled - grandCollected);

  const occupiedBeds = beds.filter((b) => b.status === "occupied").length;
  const lowStockCount = pharmacyItems.filter(
    (p) => p.stockQty <= p.reorderLevel
  ).length;
  const pendingLabsCount = labReports.filter(
    (r) => r.status === "pending"
  ).length;

  // Doctor-wise OPD count & estimated visiting specialist payout
  const doctorStats = INITIAL_DOCTORS.map((doc) => {
    const docTokens = tokens.filter(
      (t) =>
        t.doctorSlug === doc.slug ||
        t.doctorName.toLowerCase() === doc.name.toLowerCase()
    );
    const completedCount = docTokens.filter(
      (t) => t.status === "completed"
    ).length;
    const consultationFee = doc.isOwner ? 300 : 400;
    const grossFee = docTokens.length * consultationFee;
    const settlementShare = doc.isOwner ? grossFee : Math.round(grossFee * 0.7);
    return {
      ...doc,
      totalVisits: docTokens.length,
      completedCount,
      consultationFee,
      grossFee,
      settlementShare,
    };
  });

  const csvRows: Array<Array<string | number>> = [
    ["Gani Hospital MIS Report", fromDate || "All", toDate || "All"],
    [],
    ["Collection Mode", "Amount (INR)"],
    ["Cash", cashTotal],
    ["UPI", upiTotal],
    ["Card", cardTotal],
    ["Total Collected", grandCollected],
    ["Pending Dues", pendingBalance],
    [],
    ["Doctor", "Department", "Type", "OPD Visits", "Completed", "Gross OPD (INR)", "Settlement Payout (INR)"],
    ...doctorStats.map((d) => [
      d.name,
      d.department,
      d.isOwner ? "Chief / Owner" : "Visiting",
      d.totalVisits,
      d.completedCount,
      d.grossFee,
      d.settlementShare,
    ]),
  ];

  return (
    <HmsShell user={user}>
      <div className="space-y-6">
        {/* Print Letterhead */}
        <div className="hidden print:flex items-center gap-3 border-b-2 border-[#1B3B7B] pb-3">
          <HospitalLogo className="w-11 h-11 shrink-0" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1B3B7B]">
              GANI HOSPITAL — SHIFT CLOSING &amp; MIS REPORT
            </h2>
            <p className="text-xs text-slate-600">
              314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 · Ph: 04633 - 299300
            </p>
          </div>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#102654]">
              Owner Shift Closing & Visiting Doctor MIS
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Daily Cash/UPI/Card collection reconciliation, hospital occupancy, and visiting specialist payouts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ExportMisCsvButton
              filename={`gani-hms-mis-${fromDate || "all"}-to-${toDate || "today"}.csv`}
              rows={csvRows}
            />
            <PrintButton />
          </div>
        </div>

        {/* Date Range Filter */}
        <form
          method="GET"
          className="print:hidden bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              From Date
            </label>
            <input
              type="date"
              name="from"
              defaultValue={fromDate}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              To Date
            </label>
            <input
              type="date"
              name="to"
              defaultValue={toDate}
              className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-[#1B3B7B] hover:bg-[#102654] text-white text-xs font-semibold"
          >
            Apply Filter
          </button>
          {(fromDate || toDate) && (
            <Link
              href="/hms/reports"
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Reset
            </Link>
          )}
        </form>

        {/* Collection KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Collected
              </span>
              <TrendingUp className="w-4 h-4 text-[#1B3B7B]" />
            </div>
            <p className="text-2xl font-bold text-[#102654] mt-2">
              ₹{grandCollected.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Pending dues: ₹{pendingBalance.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cash Counter
              </span>
              <Banknote className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-700 mt-2">
              ₹{cashTotal.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Physical drawer reconciliation
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                UPI / QR Receipts
              </span>
              <Smartphone className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-700 mt-2">
              ₹{upiTotal.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">GPay / PhonePe / Paytm</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Card / POS
              </span>
              <CreditCard className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-purple-700 mt-2">
              ₹{cardTotal.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">Debit / Credit terminals</p>
          </div>
        </div>

        {/* Operational Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#102654] text-white rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                Today&apos;s OPD Tokens
              </p>
              <p className="text-2xl font-bold mt-1">{tokens.length}</p>
            </div>
            <Users className="w-8 h-8 text-[#E04F5F]" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                IPD Bed Occupancy
              </p>
              <p className="text-2xl font-bold text-[#102654] mt-1">
                {occupiedBeds} / {beds.length}
              </p>
            </div>
            <BedDouble className="w-8 h-8 text-[#1B3B7B]" />
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                Pending Lab / Low Stock
              </p>
              <p className="text-2xl font-bold text-[#E04F5F] mt-1">
                {pendingLabsCount} Lab • {lowStockCount} Rx
              </p>
            </div>
            <Stethoscope className="w-8 h-8 text-[#E04F5F]" />
          </div>
        </div>

        {/* Visiting Doctor Settlement Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#102654]">
                Doctor-Wise OPD & Visiting Specialist Settlement
              </h2>
              <p className="text-xs text-slate-500">
                Owners (100% clinic share) • Visiting Specialists (70% specialist payout / 30% hospital share)
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">OPD Visits</th>
                  <th className="py-3 px-4">Completed</th>
                  <th className="py-3 px-4">Gross OPD</th>
                  <th className="py-3 px-4 text-right">Settlement Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {doctorStats.map((doc) => (
                  <tr key={doc.slug} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-semibold text-[#102654]">
                      {doc.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {doc.department}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          doc.isOwner
                            ? "bg-blue-50 text-[#1B3B7B]"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {doc.isOwner ? "Chief / Owner" : "Visiting"}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {doc.totalVisits}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {doc.completedCount}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      ₹{doc.grossFee.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#102654]">
                      ₹{doc.settlementShare.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </HmsShell>
  );
}
