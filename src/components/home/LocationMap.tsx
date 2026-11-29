"use client";

import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { HOSPITAL } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/site-settings";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

interface LocationMapProps {
  settings?: PublicSiteSettings;
  home?: PublicHomePage;
}

export default function LocationMap({ settings, home }: LocationMapProps) {
  const { t } = useLanguage();
  const address = settings?.address || HOSPITAL.address;
  const phone = settings?.phone || HOSPITAL.phone;
  const opdHours = settings?.opdHours || HOSPITAL.opdHours;
  const emergencyHours = settings?.emergencyHours || HOSPITAL.emergencyHours;
  const googleMapsUrl = settings?.googleMapsUrl || HOSPITAL.googleMapsUrl;
  const embedUrl = settings?.googleMapsEmbedUrl;

  return (
    <section className="bg-card section-padding">
      <div className="container-custom">
        <SectionHeading
          label={t(home?.locationLabel || "Location", home?.locationLabelTa || "இருப்பிடம்")}
          title={t(home?.locationTitle || "Visit Gani Hospital", home?.locationTitleTa || "கனி மருத்துவமனையை அணுக")}
          subtitle={t(
            home?.locationSubtitle ||
              `Conveniently located in ${HOSPITAL.location}, serving families across ${HOSPITAL.district} District.`,
            home?.locationSubtitleTa ||
              `கடையநல்லூரில் அமைந்துள்ள எங்கள் மருத்துவமனை ${HOSPITAL.district} மாவட்ட குடும்பங்களுக்கு சேவை செய்கிறது.`
          )}
        />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-stretch">
          {/* Info Panel */}
          <div className="lg:col-span-2">
            <div className="bg-primary-dark text-white rounded-2xl p-8 h-full flex flex-col justify-between shadow-lg">
              <div>
                <h3 className="font-display text-2xl font-bold mb-6">
                  {t("Visit Us", "எங்களை நேரில் சந்திக்க")}
                </h3>

                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-5 h-5 text-white/80" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white/60 mb-0.5">
                        {t("Address", "முகவரி")}
                      </p>
                      <p className="text-white/90 text-sm leading-relaxed">
                        {address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-white/80" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white/60 mb-0.5">
                        {t("Phone", "தொலைபேசி")}
                      </p>
                      <a
                        href={`tel:${phone}`}
                        className="text-white/90 text-sm hover:text-white transition-colors"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-white/80" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-white/60 mb-0.5">
                        {t("Working Hours", "வேலை நேரம்")}
                      </p>
                      <p className="text-white/90 text-sm">
                        {t("OPD", "OP நேரம்")}: {opdHours}
                      </p>
                      <p className="text-white/90 text-sm">
                        {t("Emergency", "அவசரம்")}: {emergencyHours}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <a
                href={googleMapsUrl}
                target={googleMapsUrl !== "#" ? "_blank" : undefined}
                rel={
                  googleMapsUrl !== "#" ? "noopener noreferrer" : undefined
                }
                className="mt-8 inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-5 py-3 rounded-xl font-semibold text-sm transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                {t("Get Directions", "வழிகாட்டுதல் பெற")}
              </a>
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl overflow-hidden h-full min-h-[350px] bg-primary-light border border-border/50 shadow-sm">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title="Gani Hospital Location Map"
                  className="w-full h-full min-h-[350px] border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center min-h-[350px]">
                  <div className="text-center p-6">
                    <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-3">
                      <MapPin className="w-8 h-8 text-primary/40" />
                    </div>
                    <p className="text-primary/70 font-heading font-medium">
                      {t("Google Map", "கூகுள் வரைபடம்")}
                    </p>
                    <p className="text-primary/50 text-sm mt-1 max-w-sm mx-auto">
                      {t(
                        "Paste the Google Maps embed URL or <iframe> in Admin → Site Settings → Contact",
                        "நிர்வாக பேனல் → Site Settings → Contact-ல் Google Maps Embed URL-ஐ ஒட்டவும்"
                      )}
                    </p>
                    {googleMapsUrl && googleMapsUrl !== "#" && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {t("Open in Google Maps", "Google Maps-ல் திறக்க")}
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
