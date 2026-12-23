import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CalendarDays, ArrowRight, Stethoscope, Clock } from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { INITIAL_DOCTORS } from "@/lib/constants";
import { getDoctors } from "@/lib/payload";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Doctors",
  description: "Meet the expert medical team at Gani Hospital — Dr. Baseera Banu (MBBS, MS OG), Dr. Usman (MBBS), and our specialist consultants.",
};

const doctorPhotos: Record<string, string> = {
  "dr-baseera-banu": "/images/doctor-female.jpg",
  "dr-usman": "/images/doctor-male.jpg",
};

interface ScheduleSlot {
  day: string;
  startTime: string;
  endTime: string;
}

interface DoctorCardItem {
  slug: string;
  name: string;
  degrees: string;
  specialization: string;
  designation: string;
  photoUrl: string;
  schedule: ScheduleSlot[];
}

const DAY_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function formatScheduleSummary(schedule: ScheduleSlot[]): {
  days: string;
  timings: string;
} {
  if (!schedule || schedule.length === 0) {
    return { days: "By Appointment", timings: "As Scheduled" };
  }

  const uniqueDays = Array.from(new Set(schedule.map((s) => s.day))).sort(
    (a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b)
  );

  const isMonToSat =
    uniqueDays.length === 6 &&
    DAY_ORDER.slice(0, 6).every((d) => uniqueDays.includes(d));
  const isDaily = uniqueDays.length === 7;

  const daysLabel = isDaily
    ? "Daily (Mon – Sun)"
    : isMonToSat
      ? "Mon – Sat"
      : uniqueDays.map((d) => d.slice(0, 3)).join(", ");

  const uniqueTimes = Array.from(
    new Set(
      schedule.map((s) =>
        s.startTime === "Visiting" ? s.endTime : `${s.startTime} – ${s.endTime}`
      )
    )
  );

  return {
    days: daysLabel,
    timings: uniqueTimes.join(", "),
  };
}

export default async function DoctorsPage() {
  let doctors: DoctorCardItem[] = INITIAL_DOCTORS.map((d) => ({
    slug: d.slug,
    name: d.name,
    degrees: d.degrees,
    specialization: d.specialization,
    designation: d.designation,
    photoUrl: doctorPhotos[d.slug] || "/images/doctor-female.jpg",
    schedule: [],
  }));

  try {
    const cmsDoctors = await getDoctors(20);
    if (cmsDoctors && cmsDoctors.length > 0) {
      doctors = cmsDoctors.map((doc) => {
        const d = doc as unknown as Record<string, unknown>;
        const slug = String(d.slug);
        const photo = d.photo as Record<string, unknown> | undefined;
        const rawSchedule = Array.isArray(d.schedule)
          ? (d.schedule as Array<Record<string, unknown>>)
          : [];
        return {
          slug,
          name: String(d.name),
          degrees: String(d.degrees || ""),
          specialization: String(d.specialization || ""),
          designation: String(d.designation || "Specialist Consultant"),
          photoUrl: photo && photo.url ? String(photo.url) : (doctorPhotos[slug] || "/images/doctor-female.jpg"),
          schedule: rawSchedule.map((s) => ({
            day: String(s.day || ""),
            startTime: String(s.startTime || ""),
            endTime: String(s.endTime || ""),
          })),
        };
      });
    }
  } catch {
    // Fall back to INITIAL_DOCTORS
  }

  const futureSlots = [
    { title: "Cardiology Consultant", role: "Heart & Vascular Care" },
    { title: "Anesthesiology Consultant", role: "Surgical & Pain Care" },
    { title: "Pediatrics Consultant", role: "Newborn & Child Care" },
  ].slice(0, Math.max(0, 5 - doctors.length));

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Our Doctors
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Our Medical Experts
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Qualified, experienced, and compassionate — our doctors are here for you.
          </p>
        </div>
      </section>

      {/* Doctors Grid */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <SectionHeading
            label="Meet the Team"
            title="Doctors Who Care"
            subtitle="Our team of specialists brings years of experience and a deep commitment to patient wellbeing."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {doctors.map((doc, i) => (
              <ScrollReveal key={doc.slug} delay={i * 0.1}>
                <div className="group bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-border/50 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
                  {/* Photo — clickable on mobile as well as hoverable on desktop */}
                  <Link
                    href={`/doctors/${doc.slug}`}
                    className="aspect-[3/4] bg-gradient-to-b from-primary-light to-cream relative overflow-hidden block"
                  >
                    <Image
                      src={doc.photoUrl}
                      alt={`${doc.name} — ${doc.specialization}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="hidden md:flex absolute inset-0 bg-primary-dark/60 opacity-0 group-hover:opacity-100 transition-opacity items-end p-5">
                      <span className="inline-flex items-center gap-2 bg-white text-primary px-4 py-2.5 rounded-lg text-sm font-semibold w-full justify-center">
                        View Full Profile <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <Link href={`/doctors/${doc.slug}`}>
                        <h3 className="font-display text-xl font-bold text-foreground hover:text-primary transition-colors mb-0.5">{doc.name}</h3>
                      </Link>
                      <p className="text-primary font-medium text-sm mb-1">{doc.degrees}</p>
                      <p className="text-muted text-sm mb-3">{doc.specialization}</p>
                    </div>
                    <div className="space-y-3">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-accent bg-blush px-2.5 py-1 rounded-full">
                        {doc.designation}
                      </span>
                      <div className="flex items-center justify-between pt-2 border-t border-border/40">
                        <Link
                          href={`/doctors/${doc.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-foreground/80 hover:text-primary"
                        >
                          View Profile <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`/book-appointment?doctor=${doc.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark shrink-0"
                        >
                          <CalendarDays className="w-3.5 h-3.5" /> Book
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}

            {/* Placeholder cards for future doctors if fewer than 5 in CMS */}
            {futureSlots.map((item, n) => (
              <ScrollReveal key={item.title} delay={0.2 + n * 0.05}>
                <div className="bg-card/70 rounded-2xl border-2 border-dashed border-border flex items-center justify-center min-h-[340px] sm:min-h-[480px] h-full">
                  <div className="text-center p-6">
                    <div className="w-16 h-16 rounded-full bg-primary-light text-primary mx-auto flex items-center justify-center mb-3">
                      <Stethoscope className="w-7 h-7" />
                    </div>
                    <p className="text-foreground text-sm font-heading font-semibold">{item.title}</p>
                    <p className="text-muted text-xs mt-1">{item.role}</p>
                    <p className="text-muted/60 text-xs mt-2">Update profile via Admin Panel</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Combined OPD & Visiting Specialists Timetable */}
      <section className="bg-cream section-padding">
        <div className="container-custom">
          <SectionHeading
            label="Consultation Timetable"
            title="OPD & Visiting Specialists Schedule"
            subtitle="Check doctor visiting days and timings at a glance before booking your appointment."
          />

          <div className="max-w-5xl mx-auto bg-card rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-primary-dark text-white text-xs uppercase tracking-wider font-heading">
                    <th className="py-4 px-5">Doctor</th>
                    <th className="py-4 px-5">Specialty</th>
                    <th className="py-4 px-5">Visiting Days</th>
                    <th className="py-4 px-5">Timings</th>
                    <th className="py-4 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 text-sm">
                  {doctors.map((doc) => {
                    const summary = formatScheduleSummary(doc.schedule);
                    return (
                      <tr key={doc.slug} className="hover:bg-primary-light/20 transition-colors">
                        <td className="py-4 px-5">
                          <Link
                            href={`/doctors/${doc.slug}`}
                            className="font-semibold text-foreground hover:text-primary transition-colors block"
                          >
                            {doc.name}
                          </Link>
                          <span className="text-xs text-muted">{doc.degrees}</span>
                        </td>
                        <td className="py-4 px-5 text-foreground/80">{doc.specialization}</td>
                        <td className="py-4 px-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-light/70 text-primary-dark">
                            <CalendarDays className="w-3.5 h-3.5 text-primary" />
                            {summary.days}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-muted">
                          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                            <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                            {summary.timings}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <Link
                            href={`/book-appointment?doctor=${doc.slug}`}
                            className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            Book <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
