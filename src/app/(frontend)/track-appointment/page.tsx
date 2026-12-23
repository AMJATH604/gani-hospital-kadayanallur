"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  CalendarDays,
  Clock,
  User,
  Stethoscope,
  Phone,
  MessageCircle,
  CheckCircle2,
  Hourglass,
  XCircle,
  ArrowRight,
} from "lucide-react";
import type { TrackedAppointment } from "@/app/actions";
import { HOSPITAL, formatWhatsAppNumber } from "@/lib/constants";
import { useLanguage } from "@/hooks/useLanguage";

const statusStyles: Record<
  TrackedAppointment["status"],
  {
    en: string;
    ta: string;
    badgeClass: string;
    icon: React.ReactNode;
  }
> = {
  pending: {
    en: "Pending Confirmation",
    ta: "உறுதிப்படுத்தல் நிலுவையில்",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    icon: <Hourglass className="w-3.5 h-3.5" />,
  },
  confirmed: {
    en: "Confirmed",
    ta: "உறுதி செய்யப்பட்டது",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  completed: {
    en: "Completed",
    ta: "நிறைவடைந்தது",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  cancelled: {
    en: "Cancelled",
    ta: "ரத்து செய்யப்பட்டது",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

export default function TrackAppointmentPage() {
  const { t } = useLanguage();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<TrackedAppointment[]>([]);

  const whatsapp = formatWhatsAppNumber(HOSPITAL.whatsapp, "919787381234");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { trackAppointmentsByPhone } = await import("@/app/actions");
      const res = await trackAppointmentsByPhone(phone);
      setSearched(true);
      if (!res.success) {
        setError(res.message || "Unable to check status.");
        setResults([]);
      } else {
        setResults(res.appointments);
      }
    } catch {
      setError("Unable to check status right now. Please try again.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-16 md:py-20">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">
              {t("Home", "முகப்பு")}
            </Link>
            <span className="mx-2">›</span>
            {t("Track Appointment", "முன்பதிவு நிலை")}
          </p>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3">
            {t("Track Your Appointment", "உங்கள் முன்பதிவு நிலையைப் பார்க்க")}
          </h1>
          <p className="text-white/75 text-base md:text-lg max-w-xl mx-auto">
            {t(
              "Enter the mobile number used during booking to check whether your slot is confirmed.",
              "முன்பதிவு செய்த மொபைல் எண்ணை உள்ளிட்டு உங்கள் நேர உறுதிப்படுத்தலைப் பார்க்கவும்."
            )}
          </p>
        </div>
      </section>

      {/* Lookup Form & Results */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom max-w-2xl">
          <form
            onSubmit={handleSearch}
            className="bg-card rounded-2xl p-6 sm:p-8 border border-border/50 shadow-sm mb-8"
          >
            <label className="block text-sm font-medium text-foreground mb-2">
              <Phone className="w-4 h-4 inline mr-1.5 text-primary" />
              {t("Registered Mobile Number", "பதிவு செய்த மொபைல் எண்")}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., 9876543210"
                className="flex-1 px-4 py-3 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark disabled:bg-muted text-white px-6 py-3 rounded-xl font-semibold text-sm transition-colors shrink-0"
              >
                <Search className="w-4 h-4" />
                {loading
                  ? t("Checking...", "சரிபார்க்கிறது...")
                  : t("Check Status", "நிலையைப் பார்")}
              </button>
            </div>
            {error && (
              <p className="mt-3 text-xs text-red-600 font-medium">{error}</p>
            )}
          </form>

          {searched && !error && results.length === 0 && (
            <div className="bg-card rounded-2xl p-8 border border-border/50 text-center shadow-sm">
              <p className="font-heading font-semibold text-foreground mb-1">
                {t(
                  "No appointments found for this number",
                  "இந்த எண்ணில் முன்பதிவுகள் எதுவும் இல்லை"
                )}
              </p>
              <p className="text-sm text-muted mb-5">
                {t(
                  "Please double-check the mobile number or book a new appointment.",
                  "மொபைல் எண்ணைச் சரிபார்க்கவும் அல்லது புதிய முன்பதிவு செய்யவும்."
                )}
              </p>
              <Link
                href="/book-appointment"
                className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                {t("Book Appointment", "முன்பதிவு செய்யுங்கள்")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-4">
              {results.map((appt) => {
                const st = statusStyles[appt.status] || statusStyles.pending;
                return (
                  <div
                    key={appt.id}
                    className="bg-card rounded-2xl p-6 border border-border/60 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/40">
                      <div className="flex items-center gap-2 text-sm font-heading font-semibold text-foreground">
                        <User className="w-4 h-4 text-primary" />
                        <span>{appt.patientLabel}</span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${st.badgeClass}`}
                      >
                        {st.icon}
                        {t(st.en, st.ta)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-foreground/85">
                        <Stethoscope className="w-4 h-4 text-primary shrink-0" />
                        <span>
                          <strong>{appt.doctor}</strong> · {appt.department}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground/85">
                        <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                        <span>{appt.appointmentDate}</span>
                        <Clock className="w-4 h-4 text-primary ml-1 shrink-0" />
                        <span>{appt.timeSlot}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
                      <span>
                        {t(
                          "Need to reschedule or cancel?",
                          "நேரத்தை மாற்ற வேண்டுமா?"
                        )}
                      </span>
                      <a
                        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                          `Hello Gani Hospital, regarding my appointment (${appt.appointmentDate}, ${appt.timeSlot}) with ${appt.doctor}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-primary font-semibold hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                        {t("Message Reception on WhatsApp", "வாட்ஸ்அப்பில் தொடர்பு கொள்ள")}
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
