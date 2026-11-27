"use client";

import {
  Building2,
  UserCheck,
  Clock,
  Baby,
  Heart,
  Award,
} from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { WHY_CHOOSE_US } from "@/lib/constants";
import { useLanguage } from "@/hooks/useLanguage";

const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-5 h-5" />,
  UserCheck: <UserCheck className="w-5 h-5" />,
  Clock: <Clock className="w-5 h-5" />,
  Baby: <Baby className="w-5 h-5" />,
  Heart: <Heart className="w-5 h-5" />,
  Award: <Award className="w-5 h-5" />,
};

export default function WhyChooseUs() {
  const { t } = useLanguage();

  return (
    <section className="bg-primary-light/25 section-padding">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left column — sticky editorial heading */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <SectionHeading
              label={t("Why Choose Us", "எங்களை ஏன் தேர்வு செய்ய வேண்டும்")}
              title={t("The Gani Hospital Difference", "கனி மருத்துவமனை வித்தியாசம்")}
              align="left"
              className="mb-0"
            />
            <p className="text-muted text-[15px] leading-relaxed mt-4 max-w-sm">
              {t(
                "We combine medical expertise with compassionate, family-centered care to give every mother and child the safest experience.",
                "ஒவ்வொரு தாய்க்கும் குழந்தைக்கும் சிறந்த அனுபவத்தை வழங்க, மருத்துவ நிபுணத்துவத்தையும் அக்கறையான பராமரிப்பையும் ஒருங்கிணைக்கிறோம்."
              )}
            </p>
          </div>

          {/* Right column — staggered 2-column editorial features */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {WHY_CHOOSE_US.map((item, i) => (
                <div
                  key={item.title}
                  className={`group flex gap-4 p-4 rounded-2xl transition-colors hover:bg-white/80 ${
                    i % 2 !== 0 ? "sm:mt-6" : ""
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-border/60 shadow-sm text-primary flex items-center justify-center shrink-0 mt-0.5 transition-colors group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                    {iconMap[item.icon]}
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-foreground mb-1">
                      {t(item.title, item.titleTa)}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
