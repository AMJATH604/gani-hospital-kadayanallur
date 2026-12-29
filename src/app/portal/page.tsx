import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  FileText,
  Phone,
  Clock,
  Stethoscope,
  ClipboardList,
  LogOut,
  Home,
  UserCheck,
} from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { getHmsSession } from "@/lib/hms-auth";
import {
  getTodayOpdTokens,
  getPatientAllConsultations,
} from "@/app/hms/actions";
import {
  getPatientInvoicesByPhone,
  getPatientProfileByPhone,
} from "@/app/hms/phase2-actions";
import { getHmsLabReports } from "@/app/hms/phase3-actions";
import { getDischargeSummaries } from "@/app/hms/discharge-actions";
import { trackAppointmentsByPhone } from "@/app/actions";
import PortalClient from "@/components/hms/PortalClient";

export const dynamic = "force-dynamic";

export default async function PatientPortalPage() {
  const session = await getHmsSession();
  if (!session || (session.role !== "patient" && session.role !== "admin")) {
    redirect("/hms/login");
  }
  const patientName = session.name;
  const patientPhone = session.phone || "";
  const uhid = session.uhid || "—";

  const [
    trackedRes,
    todayTokens,
    consultations,
    labReports,
    invoices,
    dischargeSummaries,
    profile,
  ] = await Promise.all([
    trackAppointmentsByPhone(patientPhone),
    getTodayOpdTokens(),
    getPatientAllConsultations(patientPhone),
    getHmsLabReports(patientPhone),
    getPatientInvoicesByPhone(patientPhone),
    getDischargeSummaries({ phoneFilter: patientPhone, finalizedOnly: true }),
    getPatientProfileByPhone(patientPhone),
  ]);

  const patientTokens = todayTokens.filter(
    (t) =>
      t.phone.replace(/\D/g, "").slice(-10) ===
      patientPhone.replace(/\D/g, "").slice(-10)
  );
  const latestVisit = patientTokens[0];
  const nextAppt = trackedRes.appointments[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row print:block print:bg-white">
      {/* Left Sidebar */}
      <aside className="print:hidden lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-5 flex flex-col justify-between shrink-0">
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
            <a
              href="tel:7695858677"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 text-xs font-medium"
            >
              <Phone className="w-4 h-4" /> 24/7 Emergency Call
            </a>
            <Link
              href="/hms/login"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-slate-600 hover:bg-slate-50 text-xs font-medium"
            >
              <LogOut className="w-4 h-4" /> Sign Out / Switch
            </Link>
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-2.5 pt-4 border-t border-slate-100">
          <div className="w-8 h-8 rounded-full bg-[#1B3B7B] text-white text-xs font-bold flex items-center justify-center">
            {patientName.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {patientName}
            </p>
            <p className="text-[11px] text-slate-400">{uhid}</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 print:p-0">
        <div className="max-w-4xl mx-auto space-y-6">
          <p className="print:hidden text-xs font-semibold text-slate-400 uppercase tracking-wider">
            My Health · {patientPhone}
          </p>

          {/* Bold Navy Greeting Banner */}
          <div className="print:hidden rounded-3xl bg-gradient-to-br from-[#102654] via-[#1B3B7B] to-[#15316F] text-white p-6 sm:p-8 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">
                  Vanakkam, {patientName}
                </h1>
                <p className="text-white/75 text-xs sm:text-sm mt-1">
                  Your appointments, lab reports, bills, prescriptions &amp; discharge summaries in one place.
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
                <FileText className="w-4 h-4" /> Reports, Bills &amp; Summaries
              </a>
            </div>
          </div>

          {/* Patient Profile Summary */}
          {profile && (
            <div className="print:hidden bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#102654]">
                <UserCheck className="w-4 h-4 text-[#E04F5F]" /> Profile:
              </span>
              <span>Age/Gender: <strong className="capitalize text-slate-900">{profile.age || "—"}y / {profile.gender || "—"}</strong></span>
              <span>Blood Group: <strong className="text-[#E04F5F]">{profile.bloodGroup || "—"}</strong></span>
              <span>Address: <strong className="text-slate-900">{profile.address || "Kadayanallur"}</strong></span>
            </div>
          )}

          {/* Next Appointment / Active OPD Token */}
          <div className="print:hidden bg-white rounded-2xl border border-slate-200 p-6">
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
                    Status:{" "}
                    <strong className="text-emerald-700">
                      {latestVisit.status.replace("_", " ")}
                    </strong>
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
                <Link
                  href="/book-appointment"
                  className="text-[#E04F5F] font-semibold hover:underline"
                >
                  Book one now →
                </Link>
              </p>
            )}
          </div>

          {/* Interactive Records, Bills, Labs & Downloads */}
          <PortalClient
            consultations={consultations}
            labReports={labReports}
            invoices={invoices}
            dischargeSummaries={dischargeSummaries}
            patientPhone={patientPhone}
          />
        </div>
      </main>
    </div>
  );
}
