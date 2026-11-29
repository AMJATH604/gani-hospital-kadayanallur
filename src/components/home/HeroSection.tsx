"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Phone, CalendarDays, ShieldCheck, Baby, Building2, BedDouble, Clock } from "lucide-react";
import { HOSPITAL } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/site-settings";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

interface HeroSectionProps {
  settings?: PublicSiteSettings;
  home?: PublicHomePage;
}

export default function HeroSection({ settings, home }: HeroSectionProps) {
  const { t } = useLanguage();
  const phone = settings?.phone || HOSPITAL.phone;
  const heroImage = settings?.heroImageUrl || "/images/hero-maternity.jpg";
  const hasCustomTitle = home?.heroTitle && home.heroTitle !== HOSPITAL.tagline;
  const deliveries = home?.heroDeliveriesCount || HOSPITAL.deliveries;
  const founded = home?.heroFoundedYear || String(HOSPITAL.founded);
  const beds = home?.heroBedCount || String(HOSPITAL.beds);

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-[#15316F]">
      {/* Subtle Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blush/10 rounded-full blur-3xl" />
      </div>

      {/* Subtle Dot Texture */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, white 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
        }}
      />

      {/* Content */}
      <div className="container-custom relative z-10 py-16 md:py-24 pb-24 md:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column — Editorial Copy */}
          <div className="lg:col-span-7">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-sage animate-pulse" />
              <span className="text-white/90 text-xs sm:text-sm font-medium font-heading tracking-wide">
                {t(
                  home?.heroBadge || `${HOSPITAL.subtitle} · ${HOSPITAL.location}`,
                  home?.heroBadgeTa || "மகப்பேறு & குழந்தை நல மருத்துவம் · கடையநல்லூர்"
                )}
              </span>
            </motion.div>

            {/* Main Heading */}
            <motion.h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.1] mb-6"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
            >
              {t("", home?.heroTitleTa || HOSPITAL.taglineTamil) ||
                (hasCustomTitle ? (
                  home.heroTitle
                ) : (
                  <>
                    Where Every{" "}
                    <span className="relative inline-block">
                      <span className="relative z-10">Birth</span>
                      <motion.span
                        className="absolute bottom-1 left-0 right-0 h-3 bg-accent/40 -z-0 rounded-sm"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.5, delay: 0.8 }}
                        style={{ originX: 0 }}
                      />
                    </span>{" "}
                    is a <span className="text-blush">Blessing</span>
                  </>
                ))}
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              className="text-base sm:text-lg text-white/80 mb-8 max-w-xl leading-relaxed font-body"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
            >
              {t(
                home?.heroSubtitle ||
                  `Trusted maternity & child healthcare with ${deliveries} successful deliveries. Expert care by qualified specialists in a warm, family-centered environment.`,
                home?.heroSubtitleTa ||
                  `${deliveries} வெற்றிகரமான பிரசவங்களுடன் நம்பகமான மகப்பேறு & குழந்தை நல மருத்துவம். தகுதிவாய்ந்த நிபுணர்களால் அன்பான, குடும்ப மையப்படுத்தப்பட்ட சூழலில் சிறந்த பராமரிப்பு.`
              )}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Link
                href="/book-appointment"
                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white px-7 py-3.5 rounded-xl text-base font-semibold transition-all hover:shadow-xl hover:shadow-accent/30 active:scale-[0.98] group"
              >
                <CalendarDays className="w-5 h-5 transition-transform group-hover:-translate-y-0.5" />
                {t(home?.heroPrimaryCta || "Book Appointment", home?.heroPrimaryCtaTa || "முன்பதிவு செய்யுங்கள்")}
              </Link>
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white px-7 py-3.5 rounded-xl text-base font-semibold transition-all group"
              >
                <Phone className="w-5 h-5 transition-transform group-hover:rotate-12" />
                {t(home?.heroSecondaryCta || "Call Now", home?.heroSecondaryCtaTa || "அழைக்கவும்")}
              </a>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              className="mt-10 flex flex-wrap items-center gap-6 text-white/75 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.55 }}
            >
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-white/90" />
                </span>
                <span>{t(`Est. ${founded}`, `நிறுவப்பட்டது ${founded}`)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <BedDouble className="w-4 h-4 text-white/90" />
                </span>
                <span>{t(`${beds} Beds`, `${beds} படுக்கைகள்`)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-white/90" />
                </span>
                <span>{t("24/7 Emergency", "24/7 அவசர சிகிச்சை")}</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column — Hero Photography Card */}
          <motion.div
            className="lg:col-span-5 relative"
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/15 aspect-[4/3] lg:aspect-[5/4] bg-primary-dark">
              <Image
                src={heroImage}
                alt="Compassionate maternity care at Gani Hospital"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/60 via-transparent to-transparent" />
              {/* Mobile-only compact milestone badge inside frame */}
              <div className="flex sm:hidden items-center justify-between gap-2 absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm rounded-xl px-3.5 py-2 shadow-md">
                <div className="flex items-center gap-2">
                  <Baby className="w-4 h-4 text-accent shrink-0" />
                  <span className="text-xs font-bold text-primary-dark">
                    {deliveries} {t("Deliveries", "பிரசவங்கள்")}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-sage flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {t("24/7 NICU", "24/7 NICU")}
                </span>
              </div>
            </div>

            {/* Floating Milestone Card */}
            <div className="hidden sm:flex items-center gap-3 bg-white text-foreground rounded-2xl px-4 py-3 shadow-xl border border-border/50 absolute -bottom-5 -left-5">
              <div className="w-11 h-11 rounded-xl bg-blush text-accent flex items-center justify-center shrink-0">
                <Baby className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display font-bold text-lg text-primary-dark leading-none">
                  {deliveries}
                </p>
                <p className="text-xs text-muted font-medium mt-0.5">
                  {t(home?.heroDeliveriesLabel || "Happy Deliveries", home?.heroDeliveriesLabelTa || "வெற்றிகரமான பிரசவங்கள்")}
                </p>
              </div>
            </div>

            {/* Floating 24/7 Badge */}
            <div className="hidden sm:flex items-center gap-2 bg-white/95 backdrop-blur-md text-primary-dark rounded-full px-4 py-2 shadow-lg border border-border/50 absolute -top-4 -right-3">
              <ShieldCheck className="w-4 h-4 text-sage" />
              <span className="text-xs font-heading font-semibold">
                {t(home?.heroNicuBadge || "24/7 Maternity & NICU", home?.heroNicuBadgeTa || "24/7 மகப்பேறு & NICU")}
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="var(--color-warm-white)"
          />
        </svg>
      </div>
    </section>
  );
}
