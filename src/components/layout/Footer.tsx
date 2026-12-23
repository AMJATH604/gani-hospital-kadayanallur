"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, Clock, Heart } from "lucide-react";
import { HOSPITAL, NAV_LINKS, SERVICES } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/site-settings";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { useLanguage } from "@/hooks/useLanguage";

interface FooterProps {
  settings?: PublicSiteSettings;
}

export default function Footer({ settings }: FooterProps) {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();
  const hospitalName = settings?.hospitalName || HOSPITAL.name;
  const tagline = t(settings?.tagline || HOSPITAL.tagline, settings?.taglineTa || HOSPITAL.taglineTamil);
  const phone = settings?.phone || HOSPITAL.phone;
  const email = settings?.email || HOSPITAL.email;
  const address = settings?.address || HOSPITAL.address;
  const opdHours = settings?.opdHours || HOSPITAL.opdHours;
  const emergencyHours = settings?.emergencyHours || HOSPITAL.emergencyHours;
  const socials = [
    { name: "Facebook", url: settings?.facebook || "#" },
    { name: "Instagram", url: settings?.instagram || "#" },
    { name: "YouTube", url: settings?.youtube || "#" },
  ];

  return (
    <footer className="bg-primary-dark text-white">
      {/* Main Footer */}
      <div className="container-custom section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Column 1 — About */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <HospitalLogo className="w-11 h-11 shrink-0" />
              <div>
                <h3 className="font-heading font-bold text-lg leading-tight">
                  {hospitalName}
                </h3>
                <p className="text-xs text-white/50 uppercase tracking-wider">
                  {t(HOSPITAL.subtitle, "மகப்பேறு & குழந்தை நல மருத்துவம்")}
                </p>
              </div>
            </div>
            <p className="text-white/70 text-sm leading-relaxed mb-5">
              {tagline}.{" "}
              {t(
                `Providing compassionate maternity and child healthcare in ${HOSPITAL.location} since ${HOSPITAL.founded}.`,
                `${HOSPITAL.founded} முதல் கடையநல்லூரில் அக்கறையான மகப்பேறு மற்றும் குழந்தை நல மருத்துவ சேவை.`
              )}
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {socials.map((platform) => (
                <a
                  key={platform.name}
                  href={platform.url}
                  target={platform.url !== "#" ? "_blank" : undefined}
                  rel={platform.url !== "#" ? "noopener noreferrer" : undefined}
                  aria-label={platform.name}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <span className="text-xs font-bold">{platform.name[0]}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div>
            <h4 className="font-heading font-semibold text-base mb-5 text-white">
              {t("Quick Links", "விரைவு இணைப்புகள்")}
            </h4>
            <ul className="space-y-2.5">
              {NAV_LINKS.filter((_, i) => i < 8).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/70 hover:text-white hover:pl-1 transition-all duration-200"
                  >
                    {t(link.label, link.labelTa)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/track-appointment"
                  className="text-sm text-white/70 hover:text-white hover:pl-1 transition-all duration-200"
                >
                  {t("Track Appointment", "முன்பதிவு நிலை")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3 — Our Services */}
          <div>
            <h4 className="font-heading font-semibold text-base mb-5 text-white">
              {t("Our Services", "எங்கள் சேவைகள்")}
            </h4>
            <ul className="space-y-2.5">
              {SERVICES.slice(0, 8).map((service) => (
                <li key={service.name}>
                  <Link
                    href="/services"
                    className="text-sm text-white/70 hover:text-white hover:pl-1 transition-all duration-200"
                  >
                    {t(service.name, service.nameTa)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact */}
          <div>
            <h4 className="font-heading font-semibold text-base mb-5 text-white">
              {t("Contact Us", "தொடர்பு கொள்ள")}
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-white/50 mt-0.5 shrink-0" />
                <span className="text-sm text-white/70">{address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-white/50 shrink-0" />
                <a
                  href={`tel:${phone}`}
                  className="text-sm text-white/70 hover:text-white transition-colors"
                >
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-white/50 shrink-0" />
                <a
                  href={`mailto:${email}`}
                  className="text-sm text-white/70 hover:text-white transition-colors"
                >
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-white/50 mt-0.5 shrink-0" />
                <div className="text-sm text-white/70">
                  <p>{t("OPD", "OP நேரம்")}: {opdHours}</p>
                  <p>{t("Emergency", "அவசரம்")}: {emergencyHours}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container-custom py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-white/50">
            © {currentYear} {hospitalName}. {t("All rights reserved.", "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.")}
          </p>
          <p className="text-sm text-white/40 flex items-center gap-1">
            {t("Made with", "உருவாக்கப்பட்டது")} <Heart className="w-3 h-3 text-accent fill-accent" /> {t("for better healthcare", "சிறந்த மருத்துவ சேவைக்காக")}
          </p>
        </div>
      </div>
    </footer>
  );
}
