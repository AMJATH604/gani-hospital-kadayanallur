import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, Clock, BedDouble, IndianRupee, ArrowRight, ClipboardList, Stethoscope, Tv } from "lucide-react";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens } from "@/app/hms/actions";
import { getHmsBeds, getHmsInvoices } from "@/app/hms/phase2-actions";
import HmsShell from "@/components/hms/HmsShell";
import { DepartmentBarsChart, RevenueTrendChart } from "@/components/hms/DashboardCharts";

export const dynamic = "force-dynamic";

export default async function HmsDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  const user = await getHmsSession();
  if (!user) {
    redirect("/hms/login");
  }

  const { module } = await searchParams;
  const [tokens, beds, invoices] = await Promise.all([
    getTodayOpdTokens(),
    getHmsBeds(),
    getHmsInvoices(),
  ]);

  const totalVisits = tokens.length;
  const waitingCount = tokens.filter((t) => t.status === "waiting").length;
  const activeCount = tokens.filter((t) => t.status === "in_consultation").length;
  const completedCount = tokens.filter((t) => t.status === "completed").length;
  const occupiedBeds = beds.filter((b) => b.status === "occupied").length;
  const occupancyPct = Math.round((occupiedBeds / Math.max(1, beds.length)) * 100);
  const totalCollection = invoices.reduce((sum, inv) => sum + inv.advancePaid, 0);

  const deptCountsMap: Record<string, number> = {};
  for (const t of tokens) {
    deptCountsMap[t.departmentName] = (deptCountsMap[t.departmentName] || 0) + 1;
  }
  const deptStats = Object.entries(deptCountsMap).map(([department, count]) => ({
    department,
    count,
  }));

  const greetingHour = new Date(Date.now() + 5.5 * 3600000).getUTCHours();
  const greeting =
    greetingHour < 12 ? "Good morning" : greetingHour < 17 ? "Good afternoon" : "Good evening";

  return (
    <HmsShell user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Greeting Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {greeting}, {user.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {user.subtitle} · Live Hospital Operations Overview
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/hms/front-office"
              className="inline-flex items-center gap-1.5 bg-[#1B3B7B] hover:bg-[#102654] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
            >
              <ClipboardList className="w-4 h-4" /> Front Office Queue
            </Link>
            <Link
              href="/hms/doctor"
              className="inline-flex items-center gap-1.5 bg-[#E04F5F] hover:bg-[#c83e4e] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
            >
              <Stethoscope className="w-4 h-4" /> Doctor Desk
            </Link>
          </div>
        </div>

        {module && (
          <div className="rounded-2xl bg-[#FFF0F2] border border-[#E04F5F]/30 px-4 py-3 text-xs sm:text-sm text-slate-800 flex items-center justify-between gap-3">
            <span>
              <strong>{module.toUpperCase()}</strong> module is scheduled in{" "}
              <strong>Phase 2 / Phase 3</strong> of{" "}
              <span className="font-semibold">gani-hms-spec.md</span>. Phase 1 live OPD, Nurse Vitals, Doctor Rx, TV Board, and Patient Portal are ready below.
            </span>
            <Link href="/hms" className="text-xs font-semibold text-[#E04F5F] hover:underline shrink-0">
              Dismiss
            </Link>
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">Today&apos;s OPD Tokens</span>
              <span className="w-8 h-8 rounded-lg bg-[#1B3B7B]/10 text-[#1B3B7B] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {totalVisits}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {completedCount} completed · {activeCount} in room
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">Waiting in Queue</span>
              <span className="w-8 h-8 rounded-lg bg-[#FFF0F2] text-[#E04F5F] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {waitingCount}
            </p>
            <p className="text-xs text-slate-500 mt-1">Across active OP rooms</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">Bed Capacity</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <BedDouble className="w-4 h-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {occupancyPct}%
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {occupiedBeds} / {beds.length} beds occupied
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">Billed Collection</span>
              <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <IndianRupee className="w-4 h-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              ₹{totalCollection.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-slate-500 mt-1">{invoices.length} invoices recorded</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <RevenueTrendChart />
          <DepartmentBarsChart data={deptStats} />
        </div>

        {/* Live OPD Queue Snapshot */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-heading font-semibold text-sm text-slate-900">
                Live OPD Queue Today
              </h3>
              <p className="text-xs text-slate-500">Synced with /token-board in real time</p>
            </div>
            <Link
              href="/token-board"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B7B] hover:underline"
            >
              <Tv className="w-3.5 h-3.5" /> Open Waiting-Room TV <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Token</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-4">Room</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tokens.slice(0, 8).map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-[#1B3B7B] tabular-nums">
                      {t.tokenCode}
                      {t.isEmergency && (
                        <span className="ml-1.5 text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">
                          EMG
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {t.patientName}
                      <span className="block text-[11px] text-slate-400">{t.phone}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {t.doctorName}
                      <span className="block text-[11px] text-slate-400">{t.departmentName}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{t.roomLabel}</td>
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
