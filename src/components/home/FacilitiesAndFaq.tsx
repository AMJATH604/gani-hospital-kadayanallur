"use client";

import { useState } from "react";
import {
  Baby,
  ScanLine,
  Ambulance,
  FlaskConical,
  BedDouble,
  Receipt,
  Building2,
  ChevronDown,
} from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

const iconMap: Record<string, React.ReactNode> = {
  Baby: <Baby className="w-5 h-5" />,
  ScanLine: <ScanLine className="w-5 h-5" />,
  Ambulance: <Ambulance className="w-5 h-5" />,
  FlaskConical: <FlaskConical className="w-5 h-5" />,
  BedDouble: <BedDouble className="w-5 h-5" />,
  Receipt: <Receipt className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
};

interface FacilitiesAndFaqProps {
  home?: PublicHomePage;
}

export default function FacilitiesAndFaq({ home }: FacilitiesAndFaqProps) {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const facilities = home?.facilities || [];
  const faqs = home?.faqs || [];

  return (
    <section className="bg-cream section-padding">
      <div className="container-custom space-y-16">
        {/* Facilities Strip */}
        {facilities.length > 0 && (
          <div>
            <SectionHeading
              label={t(home?.facilitiesLabel || "Hospital Facilities", home?.facilitiesLabelTa || "மருத்துவமனை வசதிகள்")}
              title={t(home?.facilitiesTitle || "Everything Under One Roof", home?.facilitiesTitleTa || "ஒரே கூரையின் கீழ் அனைத்து வசதிகளும்")}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {facilities.map((item, i) => (
                <div
                  key={`${item.title}-${i}`}
                  className="flex items-start gap-3.5 bg-card rounded-2xl p-4 sm:p-5 border border-border/50 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                    {iconMap[item.icon] || iconMap.Building2}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading font-semibold text-sm sm:text-base text-foreground">
                      {t(item.title, item.titleTa)}
                    </h3>
                    {item.subtitle && (
                      <p className="text-muted text-xs sm:text-sm mt-0.5 leading-relaxed">
                        {t(item.subtitle, item.subtitleTa)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bilingual Patient FAQ Accordion */}
        {faqs.length > 0 && (
          <div>
            <SectionHeading
              label={t(home?.faqLabel || "Patient FAQs", home?.faqLabelTa || "அடிக்கடி கேட்கப்படும் கேள்விகள்")}
              title={t(home?.faqTitle || "Frequently Asked Questions", home?.faqTitleTa || "நோயாளிகளின் பொதுவான கேள்விகள்")}
              subtitle={t(
                home?.faqSubtitle ||
                  "Quick answers about emergency admissions, scan timings, NICU, maternity rooms, and billing.",
                home?.faqSubtitleTa ||
                  "அவசர சிகிச்சை, ஸ்கேன் நேரம், NICU, பிரசவ அறைகள் மற்றும் கட்டண விவரங்கள் பற்றிய கேள்விகளுக்கான பதில்கள்."
              )}
            />

            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={`${faq.question}-${idx}`}
                    className="bg-card rounded-2xl border border-border/50 overflow-hidden shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-primary-light/20 transition-colors"
                    >
                      <span className="font-heading font-semibold text-sm sm:text-base text-foreground">
                        {t(faq.question, faq.questionTa)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-primary shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 text-muted text-sm leading-relaxed border-t border-border/30">
                        {t(faq.answer, faq.answerTa)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
