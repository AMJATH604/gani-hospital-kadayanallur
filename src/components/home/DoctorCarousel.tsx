"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Stethoscope } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { INITIAL_DOCTORS } from "@/lib/constants";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

export interface HomeDoctorItem {
  slug: string;
  name: string;
  degrees: string;
  specialization: string;
  designation: string;
  photoUrl?: string;
}

const doctorPhotos: Record<string, string> = {
  "dr-baseera-banu": "/images/doctor-female.jpg",
  "dr-usman": "/images/doctor-male.jpg",
};

interface DoctorCarouselProps {
  doctors?: HomeDoctorItem[];
  home?: PublicHomePage;
}

export default function DoctorCarousel({ doctors, home }: DoctorCarouselProps) {
  const { t } = useLanguage();
  const list: HomeDoctorItem[] =
    doctors && doctors.length > 0
      ? doctors
      : INITIAL_DOCTORS.map((d) => ({
          slug: d.slug,
          name: d.name,
          degrees: d.degrees,
          specialization: d.specialization,
          designation: d.designation,
          photoUrl: doctorPhotos[d.slug] || "/images/doctor-female.jpg",
        }));

  return (
    <section className="bg-cream section-padding">
      <div className="container-custom">
        <SectionHeading
          label={t(home?.doctorsLabel || "Our doctors", home?.doctorsLabelTa || "எங்கள் மருத்துவர்கள்")}
          title={t(home?.doctorsTitle || "Meet the team behind your care", home?.doctorsTitleTa || "உங்கள் பராமரிப்பின் பின்னணியில் உள்ள குழு")}
          subtitle={t(
            home?.doctorsSubtitle ||
              "Qualified, compassionate specialists dedicated to safe maternity and child healthcare.",
            home?.doctorsSubtitleTa ||
              "பாதுகாப்பான மகப்பேறு மற்றும் குழந்தை நல சிகிச்சைக்கு அர்ப்பணிக்கப்பட்ட நிபுணர்கள்."
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {list.slice(0, 9).map((doctor) => (
            <div
              key={doctor.slug}
              className="group bg-card rounded-2xl overflow-hidden border border-border/40 hover:shadow-lg transition-shadow flex flex-col"
            >
              {/* Photo — tappable on mobile as well as hoverable on desktop */}
              <Link
                href={`/doctors/${doctor.slug}`}
                className="aspect-[3/4] bg-primary-light relative overflow-hidden block"
              >
                <Image
                  src={
                    doctor.photoUrl ||
                    doctorPhotos[doctor.slug] ||
                    "/images/doctor-female.jpg"
                  }
                  alt={`${doctor.name} — ${doctor.specialization}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                {/* Desktop hover overlay */}
                <div className="hidden md:flex absolute inset-0 bg-primary-dark/60 opacity-0 group-hover:opacity-100 transition-opacity items-end p-5">
                  <span className="inline-flex items-center gap-2 bg-white text-primary px-4 py-2 rounded-lg text-sm font-semibold w-full justify-center">
                    {t("View profile", "சுயவிவரம் காண")}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>

              {/* Info */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <Link href={`/doctors/${doctor.slug}`}>
                    <h3 className="font-heading font-bold text-lg text-foreground hover:text-primary transition-colors mb-0.5">
                      {doctor.name}
                    </h3>
                  </Link>
                  <p className="text-primary text-sm font-medium mb-1">
                    {doctor.degrees}
                  </p>
                  <p className="text-muted text-sm mb-3">
                    {doctor.specialization}
                  </p>
                </div>

                <div className="space-y-3">
                  <span className="inline-block text-xs text-accent font-medium bg-blush px-2.5 py-1 rounded-full">
                    {doctor.designation}
                  </span>
                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <Link
                      href={`/doctors/${doctor.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-foreground/80 hover:text-primary transition-colors"
                    >
                      {t("View profile", "சுயவிவரம்")}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/book-appointment?doctor=${doctor.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors shrink-0"
                    >
                      <CalendarDays className="w-3.5 h-3.5" />
                      {t("Book", "முன்பதிவு")}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Placeholder for additional doctors */}
          {list.length < 3 && (
            <div className="bg-card/70 rounded-2xl border-2 border-dashed border-border flex items-center justify-center min-h-[340px] sm:min-h-[400px] h-full">
              <div className="text-center p-6">
                <div className="w-14 h-14 rounded-full bg-primary-light text-primary mx-auto flex items-center justify-center mb-3">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <p className="text-foreground text-sm font-heading font-semibold">
                  {t("Specialist consultants", "சிறப்பு மருத்துவர்கள்")}
                </p>
                <p className="text-muted text-xs mt-1 max-w-[200px] mx-auto">
                  {t(
                    "Add more doctors from the admin panel",
                    "நிர்வாக பேனலில் மருத்துவர்களைச் சேர்க்கவும்"
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="text-center mt-10">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all group"
          >
            {t("View all doctors", "அனைத்து மருத்துவர்களையும் காண்க")}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
