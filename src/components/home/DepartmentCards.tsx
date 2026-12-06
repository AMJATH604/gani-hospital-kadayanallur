"use client";

import Link from "next/link";
import {
  Baby,
  Stethoscope,
  HeartHandshake,
  HeartPulse,
  Syringe,
  Ambulance,
  ScanLine,
  Scissors,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { DEPARTMENTS } from "@/lib/constants";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

const iconMap: Record<string, React.ReactNode> = {
  Baby: <Baby className="w-6 h-6" />,
  Stethoscope: <Stethoscope className="w-6 h-6" />,
  HeartHandshake: <HeartHandshake className="w-6 h-6" />,
  HeartPulse: <HeartPulse className="w-6 h-6" />,
  Syringe: <Syringe className="w-6 h-6" />,
  Ambulance: <Ambulance className="w-6 h-6" />,
  ScanLine: <ScanLine className="w-6 h-6" />,
  Scissors: <Scissors className="w-6 h-6" />,
};

interface DepartmentCardsProps {
  home?: PublicHomePage;
}

export default function DepartmentCards({ home }: DepartmentCardsProps) {
  const { t } = useLanguage();
  const featured = DEPARTMENTS[0]; // Obstetrics & Gynecology — core specialty
  const rest = DEPARTMENTS.slice(1);

  const featuredHighlights = [
    t("Normal & C-Section Delivery", "சுக & சிசேரியன் பிரசவம்"),
    t("High-Risk Pregnancy Care", "உயர் ஆபத்து கர்ப்ப பராமரிப்பு"),
    t("24/7 Labor & Monitoring", "24/7 பிரசவ வார்டு & கண்காணிப்பு"),
  ];

  return (
    <section className="bg-warm-white section-padding">
      <div className="container-custom">
        <SectionHeading
          label={t(home?.departmentsLabel || "Our Departments", home?.departmentsLabelTa || "எங்கள் துறைகள்")}
          title={t(home?.departmentsTitle || "Specialized Care for Every Need", home?.departmentsTitleTa || "ஒவ்வொரு தேவைக்கும் சிறப்பு பராமரிப்பு")}
          subtitle={t(
            home?.departmentsSubtitle ||
              "From maternity to emergency care, our specialized departments are equipped with modern facilities and expert doctors.",
            home?.departmentsSubtitleTa ||
              "மகப்பேறு முதல் அவசர சிகிச்சை வரை, எங்கள் சிறப்புத் துறைகள் நவீன வசதிகள் மற்றும் நிபுணர் மருத்துவர்களுடன் தயாராக உள்ளன."
          )}
        />

        {/* Balanced Bento Grid: Featured Left (5 cols) + Stacked Departments Right (7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Core Department */}
          <Link
            href={`/departments/${featured.slug}`}
            className="lg:col-span-5 group block"
          >
            <div className="relative h-full bg-gradient-to-br from-primary-dark via-primary to-[#15316F] rounded-2xl p-7 sm:p-8 flex flex-col justify-between min-h-[360px] overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
              {/* Decorative ambient circle */}
              <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-blush/10 blur-2xl pointer-events-none" />

              {/* Top row: Icon + Tag */}
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                  {iconMap[featured.icon]}
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white/90 border border-white/15">
                  {t("Core Specialty", "முதன்மைத் துறை")}
                </span>
              </div>

              {/* Middle & Bottom Content */}
              <div className="relative z-10 mt-8">
                <h3 className="font-display text-2xl sm:text-[1.7rem] font-bold text-white leading-snug mb-3">
                  {t(featured.name, featured.nameTa)}
                </h3>
                <p className="text-white/80 text-sm leading-relaxed mb-5">
                  {featured.description}
                </p>

                <ul className="space-y-2 mb-6">
                  {featuredHighlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-xs sm:text-sm text-white/90"
                    >
                      <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <span className="inline-flex items-center gap-2 bg-white text-primary-dark px-4 py-2.5 rounded-xl text-sm font-semibold group-hover:bg-primary-light transition-colors">
                  {t("Explore Department", "துறையைப் பார்க்க")}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>

          {/* Right Column — Compact 2-Column Department Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 content-start">
            {rest.map((dept) => (
              <Link
                key={dept.slug}
                href={`/departments/${dept.slug}`}
                className="group block"
              >
                <div className="flex items-center gap-3.5 bg-card rounded-2xl px-4 py-3.5 border border-border/50 hover:border-primary/25 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 h-full">
                  <div
                    className={`w-11 h-11 rounded-xl ${dept.bgColor} ${dept.color} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110`}
                  >
                    {iconMap[dept.icon] || iconMap.Stethoscope}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                      {t(dept.name, dept.nameTa)}
                    </h3>
                    <p className="text-muted text-xs leading-relaxed mt-0.5 line-clamp-1">
                      {dept.description}
                    </p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-primary-light/60 text-primary flex items-center justify-center shrink-0 opacity-70 group-hover:opacity-100 group-hover:bg-primary group-hover:text-white transition-all">
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
