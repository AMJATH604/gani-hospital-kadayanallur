import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Home,
  CalendarDays,
  FileText,
  Clock,
  Stethoscope,
  Phone,
  LogOut,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { getHmsSession } from "@/lib/hms-auth";
import { getTodayOpdTokens } from "@/app/hms/actions";
import { getHmsLabReports } from "@/app/hms/phase3-actions";
import { getDischargeSummaries } from "@/app/hms/discharge-actions";
import { trackAppointmentsByPhone } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function PatientPortalPage() {
  const session = await getHmsSession();
  if (!session || (session.role !== "patient" && session.role !== "admin")) {
    redirect("/hms/login");
  }
  const patientName = session.name;
  const patientPhone = session.phone || "";
  const uhid = session.uhid || "—";

  const [trackedRes, todayTokens, labReports, dischargeSummaries] = await Promise.all([
    trackAppointmentsByPhone(patientPhone),
    getTodayOpdTokens(),
    getHmsLabReports(patientPhone),
    getDischargeSummaries({ phoneFilter: patientPhone, finalizedOnly: true }),
  ]);

  const patientTokens = todayTokens.filter(
    (t) => t.phone.replace(/\D/g, "").slice(-10) === patientPhone.replace(/\D/g, "").slice(-10)
  );
  const latestVisit = patientTokens[0];
  const nextAppt = trackedRes.appointments[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Sidebar */}
      <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 flex flex-col justify-between shrink-0">
        <div>
          <Link href="/" className="flex items-center gap-2.5 mb-8">
            <HospitalLogo className="w-9 h-9 shrink-0" />
            <div>
              <p className="font-heading font-bold text-sm text-[#102654]">
                GANI HOSPITAL
              </p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                My Health Portal
              </p>
            </div>
          </Link>

          <nav className="space-y-1">
            <Link
              href="/portal"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#FFF0F2] text-[#E04F5F] text-xs font-semibold"
            >
              <Home className="w-4 h-4" /> Home
            </Link>
            <Link
              href="/book-appointment"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 text-xs font-medium"
            >
              <CalendarDays className="w-4 h-4" /> Book Appointment
            </Link>
            <Link
              href="/track-appointment"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 text-xs font-medium"
            >
              <ClipboardList className="w-4 h-4" /> Track Booking Status
            </Link>
            <Link
              href="/hms/login"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 text-xs font-medium"
            >
              <LogOut className="w-4 h-4" /> Switch Role / Sign In
            </Link>
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-2.5 pt-4 border-t border-slate-100">
          <div className="w-8 h-8 rounded-full bg-[#1B3B7B] text-white text-xs font-bold flex items-center justify-center">
            {patientName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">{patientName}</p>
            <p className="text-[11px] text-slate-400">{uhid}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        <div className="max-w-4xl mx-auto space-y-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            My Health · {patientPhone}
          </p>

          {/* Bold Navy Greeting Banner (KIMS-style layout in Gani Navy + Coral) */}
          <div className="rounded-3xl bg-gradient-to-br from-[#102654] via-[#1B3B7B] to-[#15316F] text-white p-6 sm:p-8 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">
                  Vanakkam, {patientName}
                </h1>
                <p className="text-white/75 text-xs sm:text-sm mt-1">
                  Your health, appointments &amp; reports in one place.
                </p>
              </div>
              <span className="text-xs font-mono font-bold bg-white/15 border border-white/20 px-3 py-1.5 rounded-full">
                UHID: {uhid}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/book-appointment"
                className="flex items-center justify-center gap-2 bg-[#E04F5F] hover:bg-[#c83e4e] text-white py-3 px-4 rounded-xl text-sm font-semibold transition-colors"
              >
                <CalendarDays className="w-4 h-4" /> Book Appointment
              </Link>
              <a
                href="#reports"
                className="flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white py-3 px-4 rounded-xl text-sm font-semibold transition-colors"
              >
                <FileText className="w-4 h-4" /> My Reports &amp; Rx
              </a>
            </div>
          </div>

          {/* Next Appointment / Active OPD Token */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-heading font-semibold text-sm text-slate-900 mb-4">
              Next Appointment &amp; Today&apos;s OPD Token
            </h2>

            {latestVisit ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <div className="space-y-1">
                  <span className="inline-block text-xs font-bold bg-[#1B3B7B] text-white px-2.5 py-0.5 rounded">
                    Token: {latestVisit.tokenCode} · {latestVisit.roomLabel}
                  </span>
                  <p className="font-semibold text-slate-900 text-sm flex items-center gap-1.5 pt-1">
                    <Stethoscope className="w-4 h-4 text-[#1B3B7B]" />
                    {latestVisit.doctorName} ({latestVisit.departmentName})
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Status: <strong className="text-emerald-700">{latestVisit.status.replace("_", " ")}</strong>
                  </p>
                </div>
                <Link
                  href="/token-board"
                  target="_blank"
                  className="text-xs font-semibold text-[#1B3B7B] bg-white border border-slate-200 hover:border-[#1B3B7B] px-4 py-2 rounded-lg text-center"
                >
                  View Live TV Board →
                </Link>
              </div>
            ) : nextAppt ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">
                    {nextAppt.doctor} · {nextAppt.department}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {nextAppt.appointmentDate} at {nextAppt.timeSlot} · Status:{" "}
                    <strong className="capitalize">{nextAppt.status}</strong>
                  </p>
                </div>
                <Link
                  href="/track-appointment"
                  className="text-xs font-semibold text-[#1B3B7B] hover:underline"
                >
                  Manage Booking →
                </Link>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No active appointments found for {patientPhone}.{" "}
                <Link href="/book-appointment" className="text-[#E04F5F] font-semibold hover:underline">
                  Book one now →
                </Link>
              </p>
            )}
          </div>

          {/* Recent Prescriptions & Lab Reports */}
          <div id="reports" className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-semibold text-sm text-slate-900">
                Recent Prescriptions &amp; Lab Reports
              </h2>
              <a
                href="tel:9787381234"
                className="text-xs font-semibold text-[#1B3B7B] inline-flex items-center gap-1 hover:underline"
              >
                <Phone className="w-3.5 h-3.5" /> Lab Desk: 9787381234
              </a>
            </div>

            {latestVisit && (latestVisit.diagnosis || latestVisit.prescription || latestVisit.labOrders) && (
              <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs sm:text-sm">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Latest OPD Consultation ({latestVisit.doctorName})
                </p>
                {latestVisit.diagnosis && (
                  <p className="text-slate-600">
                    <strong>Diagnosis:</strong> {latestVisit.diagnosis}
                  </p>
                )}
                {latestVisit.prescription && (
                  <pre className="bg-slate-50 p-3 rounded-lg text-xs font-mono text-slate-700 whitespace-pre-wrap">
                    {latestVisit.prescription}
                  </pre>
                )}
                {latestVisit.labOrders && (
                  <p className="text-slate-600">
                    <strong>Ordered Tests:</strong> {latestVisit.labOrders}
                  </p>
                )}
              </div>
            )}

            {labReports.length > 0 ? (
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {labReports.map((rep) => (
                  <div key={rep.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-slate-900">
                        {rep.testName}{" "}
                        <span className="text-[11px] uppercase tracking-wider text-slate-400">
                          · {rep.category}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Ordered by {rep.orderedBy}
                        {rep.resultSummary ? ` — ${rep.resultSummary}` : ""}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full self-start sm:self-center ${
                        rep.status === "ready"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {rep.status === "ready" ? "Ready" : "Pending"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No lab or radiology reports recorded for {patientPhone} yet.
              </p>
            )}
          </div>

          {/* Finalized Discharge Summaries */}
          {dischargeSummaries.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h2 className="font-heading font-semibold text-sm text-slate-900">
                Discharge Summaries
              </h2>
              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                {dischargeSummaries.map((ds) => (
                  <div key={ds.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#102654]">
                        {ds.summaryNo} · {ds.finalDiagnosis || ds.dischargeType}
                      </p>
                      <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                        {ds.dischargeDate || "Finalized"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Doctor: {ds.admittingDoctor}
                      {ds.followUpDate ? ` · Follow-up: ${ds.followUpDate}` : ""}
                    </p>
                    {ds.adviceAndDiet && (
                      <p className="text-xs text-slate-600">{ds.adviceAndDiet}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
