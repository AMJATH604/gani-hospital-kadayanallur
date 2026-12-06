import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight, CalendarDays, Clock, GraduationCap, Languages, Award,
} from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { getDoctorBySlug, getDoctors } from "@/lib/payload";
import { INITIAL_DOCTORS } from "@/lib/constants";
import { getDoctorSchema, getBreadcrumbSchema } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  // Try CMS first, fall back to constants
  let name = slug.replace(/-/g, " ");
  let degrees = "";
  try {
    const doctor = await getDoctorBySlug(slug);
    if (doctor) {
      name = doctor.name;
      degrees = doctor.degrees;
    }
  } catch {
    const fallback = INITIAL_DOCTORS.find((d) => d.slug === slug);
    if (fallback) {
      name = fallback.name;
      degrees = fallback.degrees;
    }
  }

  return {
    title: `${name}${degrees ? ` — ${degrees}` : ""}`,
    description: `Meet ${name}${degrees ? ` (${degrees})` : ""} at Gani Hospital, Kadayanallur. Book an appointment today.`,
  };
}

export default async function DoctorDetailPage({ params }: Props) {
  const { slug } = await params;

  // Try CMS first
  let doctor: Record<string, unknown> | null = null;
  try {
    doctor = await getDoctorBySlug(slug) as Record<string, unknown> | null;
  } catch {
    // CMS not available yet — fall back to constants
  }

  // Fall back to hardcoded data
  if (!doctor) {
    const fallback = INITIAL_DOCTORS.find((d) => d.slug === slug);
    if (!fallback) notFound();
    doctor = {
      name: fallback.name,
      degrees: fallback.degrees,
      specialization: fallback.specialization,
      designation: fallback.designation,
      slug: fallback.slug,
      isOwner: fallback.isOwner,
      department: fallback.department,
      photo: null,
      bio: null,
      experience: null,
      education: [],
      languages: [{ language: "Tamil" }, { language: "English" }, { language: "Urdu" }],
      schedule: [
        { day: "Monday", startTime: "9:00 AM", endTime: "9:00 PM" },
        { day: "Tuesday", startTime: "9:00 AM", endTime: "9:00 PM" },
        { day: "Wednesday", startTime: "9:00 AM", endTime: "9:00 PM" },
        { day: "Thursday", startTime: "9:00 AM", endTime: "9:00 PM" },
        { day: "Friday", startTime: "9:00 AM", endTime: "9:00 PM" },
        { day: "Saturday", startTime: "9:00 AM", endTime: "9:00 PM" },
      ],
    };
  }

  const fallbackPhoto = slug === "dr-usman" ? "/images/doctor-male.jpg" : "/images/doctor-female.jpg";
  const photoUrl = doctor.photo && typeof doctor.photo === "object" && (doctor.photo as Record<string, unknown>).url
    ? String((doctor.photo as Record<string, unknown>).url)
    : fallbackPhoto;

  const education = (doctor.education as Array<{ degree: string; institution?: string; year?: number }>) || [];
  const languages = (doctor.languages as Array<{ language: string }>) || [];
  const schedule = (doctor.schedule as Array<{ day: string; startTime: string; endTime: string }>) || [];

  const doctorName = String(doctor.name);
  const doctorDegrees = String(doctor.degrees);
  const doctorSpec = String(doctor.specialization);
  const doctorDesignation = doctor.designation ? String(doctor.designation) : "";
  const doctorIsOwner = Boolean(doctor.isOwner);
  const doctorExperience = doctor.experience ? Number(doctor.experience) : null;

  return (
    <>
      {/* Schema.org */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            getDoctorSchema({ name: doctorName, degrees: doctorDegrees, specialization: doctorSpec, designation: doctorDesignation, slug }),
            getBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Doctors", url: "/doctors" }, { name: doctorName, url: `/doctors/${slug}` }]),
          ]),
        }}
      />
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            <Link href="/doctors" className="hover:text-white/80 transition-colors">Doctors</Link>
            <span className="mx-2">›</span>
            {doctorName}
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-2">
            {doctorName}
          </h1>
          <p className="text-white/70 text-lg">{doctorDegrees}</p>
        </div>
      </section>

      {/* Profile */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {/* Photo & Quick Info */}
            <ScrollReveal direction="left">
              <div className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border/50 sticky top-28">
                <div className="aspect-[3/4] bg-gradient-to-b from-primary-light to-cream relative">
                  {photoUrl ? (
                    <Image src={photoUrl} alt={doctorName} fill className="object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-6xl block mb-2">👩‍⚕️</span>
                        <p className="text-primary/30 text-xs">Photo via Admin Panel</p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6 text-center">
                  <h2 className="font-display text-xl font-bold text-foreground">{doctorName}</h2>
                  <p className="text-primary font-medium text-sm">{doctorDegrees}</p>
                  <p className="text-muted text-sm">{doctorSpec}</p>
                  {doctorDesignation && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-accent bg-blush px-3 py-1 rounded-full mt-3">
                      {doctorDesignation}
                    </span>
                  )}
                  <Link
                    href={`/book-appointment?doctor=${slug}`}
                    className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all"
                  >
                    <CalendarDays className="w-4 h-4" /> Book Appointment
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            {/* Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              <ScrollReveal>
                <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                  <h3 className="font-heading font-bold text-lg text-foreground mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" /> About
                  </h3>
                  <div className="text-muted leading-relaxed space-y-3 text-sm">
                    <p>
                      <strong className="text-foreground">{doctorName}</strong> is a highly skilled {doctorSpec} specialist
                      at Gani Hospital, Kadayanallur.{" "}
                      {doctorIsOwner && "As a co-founder, they bring visionary leadership and deep clinical expertise to every patient interaction."}
                    </p>
                    {doctorExperience && (
                      <p>With <strong className="text-foreground">{doctorExperience}+ years</strong> of clinical experience, they have earned the trust of hundreds of families in the region.</p>
                    )}
                  </div>
                </div>
              </ScrollReveal>

              {/* Education */}
              {education.length > 0 && (
                <ScrollReveal delay={0.1}>
                  <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                    <h3 className="font-heading font-bold text-lg text-foreground mb-4 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-primary" /> Education
                    </h3>
                    <div className="space-y-3">
                      {education.map((edu, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                          <div>
                            <p className="font-medium text-sm text-foreground">{edu.degree}</p>
                            {edu.institution && <p className="text-muted text-xs">{edu.institution}{edu.year ? ` · ${edu.year}` : ""}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              )}

              {/* Languages */}
              {languages.length > 0 && (
                <ScrollReveal delay={0.15}>
                  <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                    <h3 className="font-heading font-bold text-lg text-foreground mb-3 flex items-center gap-2">
                      <Languages className="w-5 h-5 text-primary" /> Languages Spoken
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {languages.map((lang, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-primary-light text-primary text-xs font-medium">
                          {lang.language}
                        </span>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              )}

              {/* Schedule */}
              {schedule.length > 0 && (
                <ScrollReveal delay={0.2}>
                  <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                    <h3 className="font-heading font-bold text-lg text-foreground mb-4 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" /> Consultation Schedule
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {schedule.map((s, i) => (
                        <div key={i} className="flex items-center justify-between bg-warm-white rounded-lg px-4 py-2.5">
                          <span className="text-sm font-medium text-foreground">{s.day}</span>
                          <span className="text-xs text-muted">{s.startTime} – {s.endTime}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-dark to-primary py-14">
        <div className="container-custom text-center">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold text-white mb-4">
              Consult with {doctorName}
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">
              Book a consultation today and receive expert medical care.
            </p>
            <Link
              href={`/book-appointment?doctor=${slug}`}
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-xl font-semibold transition-all hover:shadow-xl"
            >
              <CalendarDays className="w-5 h-5" /> Book Appointment
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
