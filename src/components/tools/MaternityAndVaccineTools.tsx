"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Baby, CalendarDays, Syringe, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { useLanguage } from "@/hooks/useLanguage";

function addDays(base: Date, days: number): Date {
  const d = new Date(base.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const SCAN_MILESTONES = [
  { minW: 6, maxW: 8, en: "Early Dating Scan", ta: "ஆரம்ப கர்ப்ப உறுதி ஸ்கேன்" },
  { minW: 11, maxW: 13, en: "NT Scan & First Trimester Screening", ta: "NT ஸ்கேன் & முதல் மூன்று மாத பரிசோதனை" },
  { minW: 18, maxW: 20, en: "Anomaly (Level-2) Scan", ta: "குழந்தை வளர்ச்சி (Anomaly) ஸ்கேன்" },
  { minW: 24, maxW: 28, en: "Glucose Tolerance & Growth Check", ta: "சர்க்கரை & வளர்ச்சி பரிசோதனை" },
  { minW: 32, maxW: 36, en: "Third Trimester Growth & Doppler Scan", ta: "மூன்றாவது மூன்று மாத வளர்ச்சி ஸ்கேன்" },
];

const VACCINE_SCHEDULE = [
  { days: 0, ageEn: "At Birth", ageTa: "பிறந்தவுடன்", vaccines: "BCG, OPV-0, Hepatitis B-1" },
  { days: 42, ageEn: "6 Weeks", ageTa: "6 வாரங்கள்", vaccines: "DTwP/DTaP-1, IPV-1, Hib-1, Hep B-2, Rotavirus-1, PCV-1" },
  { days: 70, ageEn: "10 Weeks", ageTa: "10 வாரங்கள்", vaccines: "DTwP/DTaP-2, IPV-2, Hib-2, Rotavirus-2, PCV-2" },
  { days: 98, ageEn: "14 Weeks", ageTa: "14 வாரங்கள்", vaccines: "DTwP/DTaP-3, IPV-3, Hib-3, Rotavirus-3, PCV-3" },
  { days: 180, ageEn: "6 Months", ageTa: "6 மாதங்கள்", vaccines: "Influenza-1 (Flu)" },
  { days: 270, ageEn: "9 Months", ageTa: "9 மாதங்கள்", vaccines: "MMR-1 / MR-1, Typhoid Conjugate (TCV)" },
  { days: 365, ageEn: "12 Months", ageTa: "12 மாதங்கள்", vaccines: "Hepatitis A-1" },
  { days: 455, ageEn: "15 Months", ageTa: "15 மாதங்கள்", vaccines: "MMR-2, Varicella-1, PCV Booster" },
];

export default function MaternityAndVaccineTools() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"pregnancy" | "vaccine">("pregnancy");
  const [lmpDate, setLmpDate] = useState("");
  const [babyDob, setBabyDob] = useState("");

  const pregnancyInfo = useMemo(() => {
    if (!lmpDate) return null;
    const lmp = new Date(`${lmpDate}T00:00:00`);
    if (Number.isNaN(lmp.getTime())) return null;

    const edd = addDays(lmp, 280);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - lmp.getTime()) / 86400000);
    const clampedDays = Math.max(0, Math.min(diffDays, 294));
    const weeks = Math.floor(clampedDays / 7);
    const days = clampedDays % 7;
    const progress = Math.min(100, Math.round((clampedDays / 280) * 100));

    const trimesterEn =
      weeks < 13 ? "1st Trimester" : weeks < 28 ? "2nd Trimester" : "3rd Trimester";
    const trimesterTa =
      weeks < 13
        ? "முதல் மூன்று மாதம்"
        : weeks < 28
          ? "இரண்டாவது மூன்று மாதம்"
          : "மூன்றாவது மூன்று மாதம்";

    const milestones = SCAN_MILESTONES.map((m) => ({
      ...m,
      fromDate: formatDate(addDays(lmp, m.minW * 7)),
      toDate: formatDate(addDays(lmp, m.maxW * 7)),
      isUpcoming: weeks <= m.maxW,
    }));

    return {
      edd: formatDate(edd),
      weeks,
      days,
      progress,
      trimesterEn,
      trimesterTa,
      milestones,
    };
  }, [lmpDate]);

  const vaccineList = useMemo(() => {
    if (!babyDob) return null;
    const dob = new Date(`${babyDob}T00:00:00`);
    if (Number.isNaN(dob.getTime())) return null;

    const today = new Date();
    return VACCINE_SCHEDULE.map((item) => {
      const dueDate = addDays(dob, item.days);
      const diffFromToday = Math.floor((dueDate.getTime() - today.getTime()) / 86400000);
      const status =
        diffFromToday < -7 ? "past" : diffFromToday <= 14 ? "due" : "upcoming";
      return {
        ...item,
        dueDateStr: formatDate(dueDate),
        status,
      };
    });
  }, [babyDob]);

  return (
    <section className="bg-warm-white section-padding">
      <div className="container-custom">
        <SectionHeading
          label={t("Mother & Baby Tools", "தாய் & சேய் நலக் கருவிகள்")}
          title={t(
            "Pregnancy Due Date & Baby Vaccine Calculators",
            "பிரசவ தேதி & குழந்தை தடுப்பூசி கால்குலேட்டர்கள்"
          )}
          subtitle={t(
            "Helpful tools for expecting mothers and new parents in Kadayanallur.",
            "கர்ப்பிணித் தாய்மார்கள் மற்றும் பெற்றோர்களுக்கான பயனுள்ள வழிகாட்டி."
          )}
        />

        <div className="max-w-4xl mx-auto bg-card rounded-3xl border border-border/60 shadow-sm overflow-hidden">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 border-b border-border/60 bg-cream/60">
            <button
              type="button"
              onClick={() => setActiveTab("pregnancy")}
              className={`flex items-center justify-center gap-2 py-4 px-4 text-sm sm:text-base font-heading font-semibold transition-colors ${
                activeTab === "pregnancy"
                  ? "bg-card text-primary border-b-2 border-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Baby className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{t("Due Date Calculator", "பிரசவ தேதி கணிப்பான்")}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("vaccine")}
              className={`flex items-center justify-center gap-2 py-4 px-4 text-sm sm:text-base font-heading font-semibold transition-colors ${
                activeTab === "vaccine"
                  ? "bg-card text-primary border-b-2 border-primary"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Syringe className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{t("Vaccine Schedule", "தடுப்பூசி அட்டவணை")}</span>
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === "pregnancy" ? (
              <div className="space-y-6">
                <div className="max-w-sm">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <CalendarDays className="w-4 h-4 inline mr-1.5 text-primary" />
                    {t(
                      "First Day of Last Menstrual Period (LMP)",
                      "கடைசி மாதவிடாயின் முதல் நாள்"
                    )}
                  </label>
                  <input
                    type="date"
                    value={lmpDate}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setLmpDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {pregnancyInfo ? (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-2xl bg-primary-dark text-white p-4">
                        <p className="text-xs text-white/70 uppercase tracking-wider">
                          {t("Estimated Due Date", "மதிப்பிடப்பட்ட பிரசவ தேதி")}
                        </p>
                        <p className="font-display text-xl font-bold mt-1">
                          {pregnancyInfo.edd}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-blush/60 border border-accent/20 p-4">
                        <p className="text-xs text-accent uppercase tracking-wider font-semibold">
                          {t("Current Stage", "தற்போதைய நிலை")}
                        </p>
                        <p className="font-display text-xl font-bold text-primary-dark mt-1">
                          {t(
                            `Week ${pregnancyInfo.weeks}, Day ${pregnancyInfo.days}`,
                            `வாரம் ${pregnancyInfo.weeks}, நாள் ${pregnancyInfo.days}`
                          )}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-primary-light/60 border border-primary/15 p-4">
                        <p className="text-xs text-primary uppercase tracking-wider font-semibold">
                          {t("Trimester", "பருவம்")}
                        </p>
                        <p className="font-display text-xl font-bold text-primary-dark mt-1">
                          {t(pregnancyInfo.trimesterEn, pregnancyInfo.trimesterTa)}
                        </p>
                      </div>
                    </div>

                    {/* Scan & Checkup Roadmap */}
                    <div>
                      <p className="text-sm font-heading font-semibold text-foreground mb-3 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-accent" />
                        {t("Recommended Scans & Checkups", "பரிந்துரைக்கப்படும் ஸ்கேன் & பரிசோதனைகள்")}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {pregnancyInfo.milestones.map((m) => (
                          <div
                            key={m.en}
                            className={`rounded-xl p-3 border text-xs sm:text-sm ${
                              m.isUpcoming
                                ? "bg-warm-white border-primary/25"
                                : "bg-muted/10 border-border/50 opacity-75"
                            }`}
                          >
                            <p className="font-semibold text-foreground">{t(m.en, m.ta)}</p>
                            <p className="text-muted text-xs mt-0.5">
                              {t(`Weeks ${m.minW}–${m.maxW}`, `வாரம் ${m.minW}–${m.maxW}`)} ·{" "}
                              {m.fromDate} – {m.toDate}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                      <p className="text-xs text-muted">
                        {t(
                          "* Estimate only. Consult Dr. Baseera Banu for clinical dating.",
                          "* இது ஒரு மதிப்பீடு மட்டுமே. துல்லியமான ஆலோசனைக்கு மருத்துவரை அணுகவும்."
                        )}
                      </p>
                      <Link
                        href="/book-appointment?doctor=dr-baseera-banu"
                        className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shrink-0"
                      >
                        {t("Book Prenatal Checkup", "மருத்துவரை முன்பதிவு செய்க")}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted">
                    {t(
                      "Select your Last Menstrual Period date above to see your Estimated Due Date and recommended scan schedule.",
                      "உங்கள் பிரசவ தேதி மற்றும் ஸ்கேன் அட்டவணையை அறிய மேலே உள்ள தேதியைத் தேர்ந்தெடுக்கவும்."
                    )}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="max-w-sm">
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <CalendarDays className="w-4 h-4 inline mr-1.5 text-primary" />
                    {t("Baby's Date of Birth", "குழந்தையின் பிறந்த தேதி")}
                  </label>
                  <input
                    type="date"
                    value={babyDob}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setBabyDob(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {vaccineList ? (
                  <div className="space-y-4">
                    <div className="divide-y divide-border/50 rounded-2xl border border-border/50 overflow-hidden">
                      {vaccineList.map((v) => (
                        <div
                          key={v.ageEn}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-warm-white/60"
                        >
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2
                              className={`w-4 h-4 mt-0.5 shrink-0 ${
                                v.status === "due"
                                  ? "text-accent"
                                  : v.status === "past"
                                    ? "text-sage"
                                    : "text-primary"
                              }`}
                            />
                            <div>
                              <p className="font-heading font-semibold text-sm text-foreground">
                                {t(v.ageEn, v.ageTa)}
                              </p>
                              <p className="text-xs text-muted">{v.vaccines}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0">
                            <span className="text-xs font-medium text-foreground">
                              {v.dueDateStr}
                            </span>
                            {v.status === "due" && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blush text-accent">
                                {t("Due Soon", "விரைவில்")}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <p className="text-xs text-muted">
                        {t(
                          "* Based on standard IAP schedule. Confirm exact doses with your pediatrician.",
                          "* பொதுவான தடுப்பூசி அட்டவணையின் அடிப்படையில். மருத்துவரிடம் உறுதிப்படுத்தவும்."
                        )}
                      </p>
                      <Link
                        href="/book-appointment?department=pediatrics"
                        className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shrink-0"
                      >
                        {t("Book Vaccination Visit", "தடுப்பூசி முன்பதிவு செய்க")}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted">
                    {t(
                      "Select your baby's Date of Birth above to generate their personalized vaccination timetable.",
                      "குழந்தையின் தடுப்பூசி தேதிகளை அறிய பிறந்த தேதியைத் தேர்ந்தெடுக்கவும்."
                    )}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
