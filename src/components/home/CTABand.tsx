"use client";

import { Phone, MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { formatWhatsAppNumber, HOSPITAL } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/site-settings";
import type { PublicHomePage } from "@/lib/home-page";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { useLanguage } from "@/hooks/useLanguage";

interface CTABandProps {
  settings?: PublicSiteSettings;
  home?: PublicHomePage;
}

export default function CTABand({ settings, home }: CTABandProps) {
  const { t } = useLanguage();
  const emergencyPhone = settings?.emergencyPhone || HOSPITAL.emergencyPhone;
  const whatsapp = formatWhatsAppNumber(settings?.whatsapp, settings?.phone || HOSPITAL.whatsapp);

  return (
    <section className="relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-accent via-accent-hover to-primary-dark" />

      {/* Decorative circles */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-white rounded-full" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-white rounded-full" />
      </div>

      <div className="container-custom relative z-10 py-14 md:py-16">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Text */}
            <div className="text-center md:text-left">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">
                {t(home?.ctaTitle || "Need Emergency Care?", home?.ctaTitleTa || "அவசர சிகிச்சை தேவையா?")}
              </h2>
              <p className="text-white/80 text-lg max-w-lg">
                {t(
                  home?.ctaSubtitle ||
                    "Our emergency team is available 24/7, 365 days. Don't hesitate — your health can't wait.",
                  home?.ctaSubtitleTa ||
                    "எங்கள் அவசர சிகிச்சைக் குழு 24/7, 365 நாட்களும் தயாராக உள்ளது. உடனே தொடர்பு கொள்ளுங்கள்."
                )}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={`tel:${emergencyPhone}`}
                className="inline-flex items-center justify-center gap-2.5 bg-white text-accent px-7 py-3.5 rounded-xl font-bold text-base transition-all hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] group"
              >
                <motion.div
                  animate={{ rotate: [0, -10, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5, repeatDelay: 3 }}
                >
                  <Phone className="w-5 h-5" />
                </motion.div>
                {t(home?.ctaCallButton || "Call Emergency", home?.ctaCallButtonTa || "அவசர அழைப்பு")}
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 text-white px-7 py-3.5 rounded-xl font-bold text-base transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                {t(home?.ctaWhatsappButton || "WhatsApp Us", home?.ctaWhatsappButtonTa || "வாட்ஸ்அப் செய்யவும்")}
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
