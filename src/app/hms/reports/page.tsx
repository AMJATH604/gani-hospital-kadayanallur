import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Banknote,
  Users,
  BedDouble,
  Stethoscope,
  TrendingUp,
  Wallet,
  Scale,
} from "lucide-react";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayIstDate } from "@/lib/hms-db";
import { getHmsInvoices, getHmsBeds } from "@/app/hms/phase2-actions";
import { getHmsLabReports, getHmsPharmacyItems } from "@/app/hms/phase3-actions";
import { getHmsExpenses, getOpdTokensInRange } from "@/app/hms/reports-actions";
import { INITIAL_DOCTORS } from "@/lib/constants";
import HmsShell from "@/components/hms/HmsShell";
import HospitalLogo from "@/components/shared/HospitalLogo";
import PrintButton from "@/components/hms/PrintButton";
import ExportMisCsvButton from "@/components/hms/ExportMisCsvButton";
import OwnerMisCharts from "@/components/hms/OwnerMisCharts";
import ExpenseTrackerClient from "@/components/hms/ExpenseTrackerClient";

export const dynamic = "force-dynamic";

type PeriodKey = "daily" | "weekly" | "monthly" | "quarterly" | "half" | "yearly";

function toIstDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() + 5.5 * 3600000).toISOString().split("T")[0];
}

function shiftIstDays(baseIso: string, daysDelta: number): string {
  const d = new Date(`${baseIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + daysDelta);
  return d.toISOString().split("T")[0];
}

function resolveRange(period: PeriodKey, today: string, from?: string, to?: string) {
  if (from || to) {
    return { fromDate: from || "2026-01-01", toDate: to || today, label: `${from || "Start"} to ${to || today}` };
  }
  switch (period) {
    case "weekly":
      return { fromDate: shiftIstDays(today, -6), toDate: today, label: "Last 7 Days" };
    case "monthly":
      return { fromDate: `${today.slice(0, 7)}-01`, toDate: today, label: "This Month" };
    case "quarterly":
      return { fromDate: shiftIstDays(today, -89), toDate: today, label: "Last 3 Months (Quarterly)" };
    case "half":
      return { fromDate: shiftIstDays(today, -179), toDate: today, label: "Last 6 Months (Half-Yearly)" };
    case "yearly":
      return { fromDate: `${today.slice(0, 4)}-01-01`, toDate: today, label: "Full Year" };
    case "daily":
    default:
      return { fromDate: today, toDate: today, label: `Today (${today})` };
  }
}

export default async function HmsReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; from?: string; to?: string }>;
}) {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const sp = await searchParams;
  const today = getTodayIstDate();
  const period = (sp.period as PeriodKey) || (sp.from || sp.to ? "daily" : "daily");
  const { fromDate, toDate, label: rangeLabel } = resolveRange(
    period,
    today,
    sp.from?.trim(),
    sp.to?.trim()
  );

  const [allInvoices, tokens, expenses, beds, labReports, pharmacyItems] = await Promise.all([
    getHmsInvoices(),
    getOpdTokensInRange(fromDate, toDate),
    getHmsExpenses(fromDate, toDate),
    getHmsBeds(),
    getHmsLabReports(),
    getHmsPharmacyItems(),
  ]);

  const invoices = allInvoices.filter((inv) => {
    const d = toIstDate(inv.createdAt);
    if (!d) return false;
    return d >= fromDate && d <= toDate;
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

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const cashExpenses = expenses
    .filter((e) => e.paymentMode === "cash")
    .reduce((sum, e) => sum + e.amount, 0);
  const netSurplus = grandCollected - totalExpenses;
  const cashInDrawer = cashTotal - cashExpenses;

  const occupiedBeds = beds.filter((b) => b.status === "occupied").length;
  const lowStockCount = pharmacyItems.filter((p) => p.stockQty <= p.reorderLevel).length;
  const pendingLabsCount = labReports.filter((r) => r.status === "pending").length;

  // Revenue by Source (including Pharmacy)
  const categories = ["OPD", "IPD", "Maternity", "Scan/Lab", "Pharmacy"];
  const sourceStats = categories.map((cat) => ({
    category: cat,
    amount: invoices
      .filter((i) => i.category.toLowerCase() === cat.toLowerCase())
      .reduce((s, i) => s + i.advancePaid, 0),
  }));
  const pharmacyRevenue = sourceStats.find((s) => s.category === "Pharmacy")?.amount || 0;

  // Income vs Expenses Trend Buckets (group by Month for >= 60 days, else by Day)
  const isLongRange = period === "quarterly" || period === "half" || period === "yearly";
  const bucketMap = new Map<string, { income: number; expense: number }>();
  for (const inv of invoices) {
    const d = toIstDate(inv.createdAt);
    const key = isLongRange ? d.slice(0, 7) : d.slice(5);
    const cur = bucketMap.get(key) || { income: 0, expense: 0 };
    cur.income += inv.advancePaid;
    bucketMap.set(key, cur);
  }
  for (const exp of expenses) {
    const d = exp.expenseDate;
    const key = isLongRange ? d.slice(0, 7) : d.slice(5);
    const cur = bucketMap.get(key) || { income: 0, expense: 0 };
    cur.expense += exp.amount;
    bucketMap.set(key, cur);
  }
  const trendPoints = Array.from(bucketMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([lbl, v]) => ({ label: lbl, income: v.income, expense: v.expense }));

  // Doctor-wise OPD count & settlement
  const doctorStats = INITIAL_DOCTORS.map((doc) => {
    const docTokens = tokens.filter(
      (t) =>
        t.doctorSlug === doc.slug ||
        t.doctorName.toLowerCase() === doc.name.toLowerCase()
    );
    const completedCount = docTokens.filter((t) => t.status === "completed").length;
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
    ["Gani Hospital Owner Finance & MIS Report", rangeLabel],
    [],
    ["Summary Metric", "Amount (INR)"],
    ["Total Received (Cash+UPI+Card)", grandCollected],
    ["Cash Received", cashTotal],
    ["UPI Received", upiTotal],
    ["Card Received", cardTotal],
    ["Pharmacy Sales", pharmacyRevenue],
    ["Total Expenses", totalExpenses],
    ["Net Surplus / Profit", netSurplus],
    ["Physical Cash in Drawer", cashInDrawer],
    ["Pending Patient Dues", pendingBalance],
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
    [],
    ["Expense Date", "Category", "Description", "Mode", "Amount (INR)"],
    ...expenses.map((e) => [e.expenseDate, e.category, e.description, e.paymentMode, e.amount]),
  ];

  const periodTabs: Array<{ key: PeriodKey; label: string }> = [
    { key: "daily", label: "Daily (Today)" },
    { key: "weekly", label: "Weekly (7D)" },
    { key: "monthly", label: "Monthly" },
    { key: "quarterly", label: "Quarterly (3M)" },
    { key: "half", label: "Half-Yearly (6M)" },
    { key: "yearly", label: "Full Year" },
  ];

  return (
    <HmsShell user={user}>
      <div className="space-y-6">
        {/* Print Letterhead */}
        <div className="hidden print:flex items-center gap-3 border-b-2 border-[#1B3B7B] pb-3">
          <HospitalLogo className="w-11 h-11 shrink-0" />
          <div>
            <h2 className="font-sans text-lg font-bold text-[#1B3B7B]">
              GANI HOSPITAL — OWNER FINANCE &amp; MIS REPORT ({rangeLabel})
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
              Owner Finance, Expenses &amp; MIS Reports
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Period: <strong className="text-[#1B3B7B]">{rangeLabel}</strong> · Collections, Pharmacy Sales, Expenses &amp; Doctor Settlements.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ExportMisCsvButton
              filename={`gani-hms-finance-${fromDate}-to-${toDate}.csv`}
              rows={csvRows}
            />
            <PrintButton />
          </div>
        </div>

        {/* 1-Click Period Tabs + Custom Date Range */}
        <div className="print:hidden bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {periodTabs.map((t) => {
              const active = !sp.from && !sp.to && period === t.key;
              return (
                <Link
                  key={t.key}
                  href={`/hms/reports?period=${t.key}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#1B3B7B] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </div>

          <form method="GET" className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              name="from"
              defaultValue={sp.from || fromDate}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              name="to"
              defaultValue={sp.to || toDate}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold"
            >
              Apply
            </button>
          </form>
        </div>

        {/* Owner Finance KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Received
              </span>
              <TrendingUp className="w-4 h-4 text-[#1B3B7B]" />
            </div>
            <p className="text-2xl font-bold text-[#102654] mt-2">
              ₹{grandCollected.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Cash ₹{cashTotal.toLocaleString("en-IN")} · UPI ₹{upiTotal.toLocaleString("en-IN")} · Card ₹{cardTotal.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Expenses
              </span>
              <Wallet className="w-4 h-4 text-[#E04F5F]" />
            </div>
            <p className="text-2xl font-bold text-[#E04F5F] mt-2">
              ₹{totalExpenses.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Cash spent: ₹{cashExpenses.toLocaleString("en-IN")} ({expenses.length} entries)
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Net Surplus / Profit
              </span>
              <Scale className="w-4 h-4 text-emerald-600" />
            </div>
            <p
              className={`text-2xl font-bold mt-2 ${
                netSurplus >= 0 ? "text-emerald-700" : "text-[#E04F5F]"
              }`}
            >
              ₹{netSurplus.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Pending dues: ₹{pendingBalance.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Cash in Drawer
              </span>
              <Banknote className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              ₹{cashInDrawer.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Pharmacy Sales: ₹{pharmacyRevenue.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Operational Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#102654] text-white rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                OPD Patients ({rangeLabel})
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

        {/* Visual Owner Charts */}
        <OwnerMisCharts
          trend={trendPoints}
          sources={sourceStats}
          doctors={doctorStats.map((d) => ({
            name: d.name,
            visits: d.totalVisits,
            grossFee: d.grossFee,
          }))}
        />

        {/* Expenses Tracker */}
        <ExpenseTrackerClient initialExpenses={expenses} todayDate={today} />

        {/* Visiting Doctor Settlement Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-[#102654]">
              Doctor-Wise OPD &amp; Visiting Specialist Settlement ({rangeLabel})
            </h2>
            <p className="text-xs text-slate-500">
              Owners (100% clinic share) • Visiting Specialists (70% specialist payout / 30% hospital share)
            </p>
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
                    <td className="py-3 px-4 text-slate-600">{doc.department}</td>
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
