"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, Stethoscope, Ambulance, Heart } from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { HOSPITAL } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/site-settings";
import type { PublicAboutPage } from "@/lib/about-page";
import { useLanguage } from "@/hooks/useLanguage";

interface AboutPreviewProps {
  settings?: PublicSiteSettings;
  about?: PublicAboutPage;
}

export default function AboutPreview({ settings, about }: AboutPreviewProps) {
  const { t } = useLanguage();
  const aboutImage =
    settings?.aboutImageUrl ||
    about?.storyImageUrl ||
    "/images/gani-hospital-building.jpg";
  const hospitalName = settings?.hospitalName || HOSPITAL.name;

  const headingEn =
    about?.homeHeading || `A Legacy of Care Since ${HOSPITAL.founded}`;
  const headingTa =
    about?.homeHeadingTa || `${HOSPITAL.founded} முதல் நம்பிக்கையான மருத்துவ சேவை`;
  const paragraph1En =
    about?.homeParagraph1 ||
    `Founded in ${HOSPITAL.founded} by Dr. Baseera Banu and Dr. Usman, Gani Hospital was born from a vision to provide world-class maternity and child healthcare to the people of ${HOSPITAL.location} and surrounding areas.`;
  const paragraph1Ta =
    about?.homeParagraph1Ta ||
    `${HOSPITAL.founded}-ஆம் ஆண்டு டாக்டர் பசீரா பானு மற்றும் டாக்டர் உஸ்மான் ஆகியோரால் தொடங்கப்பட்ட கனி மருத்துவமனை, கடையநல்லூர் மற்றும் சுற்றுவட்டார மக்களுக்கு தரமான மகப்பேறு மற்றும் குழந்தை நல சேவைகளை வழங்கி வருகிறது.`;
  const paragraph2En =
    about?.homeParagraph2 ||
    `With a dedicated team of specialists, modern facilities, and a compassionate approach, we have successfully welcomed over ${HOSPITAL.deliveries} babies into the world — each one a testament to our commitment to safe and caring healthcare.`;
  const paragraph2Ta =
    about?.homeParagraph2Ta ||
    `அர்ப்பணிப்புள்ள நிபுணர்கள், நவீன வசதிகள் மற்றும் அக்கறையான பராமரிப்புடன் ${HOSPITAL.deliveries} வெற்றிகரமான பிரசவங்களைச் செய்துள்ளோம்.`;

  const keyPoints = [
    { label: t("Modern NICU", "நவீன NICU பிரிவு"), icon: Building2 },
    { label: t("Expert Doctors", "நிபுணர் மருத்துவர்கள்"), icon: Stethoscope },
    { label: t("24/7 Emergency", "24/7 அவசர சிகிச்சை"), icon: Ambulance },
    { label: t("Family Care", "குடும்ப பராமரிப்பு"), icon: Heart },
  ];

  return (
    <section className="bg-cream section-padding overflow-hidden">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <ScrollReveal direction="left">
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl bg-primary-light overflow-hidden shadow-xl border border-border/50 relative">
                <Image
                  src={aboutImage}
                  alt="Gani Hospital Maternity Home, Kadayanallur"
                  fill
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/50 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl px-4 py-2.5 shadow-md">
                  <p className="text-xs font-heading font-bold text-primary-dark">
                    {hospitalName} · {HOSPITAL.location}
                  </p>
                  <p className="text-[11px] text-muted">
                    {t(
                      `Established ${HOSPITAL.founded} · ${HOSPITAL.beds} Beds`,
                      `நிறுவப்பட்டது ${HOSPITAL.founded} · ${HOSPITAL.beds} படுக்கைகள்`
                    )}
                  </p>
                </div>
              </div>
              {/* Decorative accent */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-accent/10 rounded-2xl -z-10" />
              <div className="absolute -top-4 -left-4 w-20 h-20 bg-primary/10 rounded-2xl -z-10" />
            </div>
          </ScrollReveal>

          {/* Text */}
          <ScrollReveal direction="right">
            <SectionHeading
              label={t("About Us", "எங்களைப் பற்றி")}
              title={t(headingEn, headingTa)}
              align="left"
              className="mb-6 md:mb-8"
            />
            <p className="text-muted leading-relaxed mb-4">
              {t(paragraph1En, paragraph1Ta)}
            </p>
            <p className="text-muted leading-relaxed mb-6">
              {t(paragraph2En, paragraph2Ta)}
            </p>

            {/* Key Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-8">
              {keyPoints.map((point) => (
                <div
                  key={point.label}
                  className="flex items-center gap-3 bg-white rounded-xl px-4 py-3 shadow-sm border border-border/40"
                >
                  <span className="w-9 h-9 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
                    <point.icon className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-medium text-foreground">{point.label}</span>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all group"
            >
              {t("Learn More About Us", "மேலும் அறிய")}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
