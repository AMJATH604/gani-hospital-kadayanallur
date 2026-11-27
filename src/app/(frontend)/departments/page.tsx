import type { Metadata } from "next";
import Link from "next/link";
import {
  Baby, Stethoscope, HeartHandshake, HeartPulse, Syringe, Ambulance, ArrowRight, CalendarDays,
} from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { DEPARTMENTS } from "@/lib/constants";
import { getDepartments } from "@/lib/payload";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Departments",
  description: "Explore our specialized departments — Obstetrics & Gynecology, Pediatrics, Cardiology, General Medicine, Anesthesiology, and 24/7 Emergency Care at Gani Hospital.",
};

const iconMap: Record<string, React.ReactNode> = {
  Baby: <Baby className="w-8 h-8" />,
  Stethoscope: <Stethoscope className="w-8 h-8" />,
  HeartHandshake: <HeartHandshake className="w-8 h-8" />,
  HeartPulse: <HeartPulse className="w-8 h-8" />,
  Syringe: <Syringe className="w-8 h-8" />,
  Ambulance: <Ambulance className="w-8 h-8" />,
};

const styleBySlug: Record<string, { color: string; bgColor: string }> = {
  "obstetrics-gynecology": { color: "text-pink-600", bgColor: "bg-pink-50" },
  "general-medicine": { color: "text-blue-600", bgColor: "bg-blue-50" },
  "pediatrics": { color: "text-green-600", bgColor: "bg-green-50" },
  "cardiology": { color: "text-red-600", bgColor: "bg-red-50" },
  "anesthesiology": { color: "text-purple-600", bgColor: "bg-purple-50" },
  "emergency": { color: "text-orange-600", bgColor: "bg-orange-50" },
};

export default async function DepartmentsPage() {
  let departments: Array<{
    name: string;
    slug: string;
    icon: string;
    description: string;
    color: string;
    bgColor: string;
  }> = DEPARTMENTS.map((d) => ({
    name: d.name,
    slug: d.slug,
    icon: d.icon,
    description: d.description,
    color: d.color,
    bgColor: d.bgColor,
  }));

  try {
    const cmsDepts = await getDepartments(20);
    if (cmsDepts && cmsDepts.length > 0) {
      departments = cmsDepts.map((doc) => {
        const d = doc as unknown as Record<string, unknown>;
        const slug = String(d.slug);
        const palette = styleBySlug[slug] || { color: "text-primary", bgColor: "bg-primary-light" };
        return {
          name: String(d.name),
          slug,
          icon: String(d.icon || "Stethoscope"),
          description: String(d.shortDescription || ""),
          color: palette.color,
          bgColor: palette.bgColor,
        };
      });
    }
  } catch {
    // Fallback to DEPARTMENTS
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Departments
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Our Departments
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Specialized care across multiple medical disciplines, all under one roof.
          </p>
        </div>
      </section>

      {/* Departments Grid */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {departments.map((dept, i) => (
              <ScrollReveal key={dept.slug} delay={i * 0.08}>
                <div className="group bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-border/50 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
                  {/* Header */}
                  <div className={`${dept.bgColor} p-8 flex items-center justify-center`}>
                    <div className={`${dept.color} transition-transform group-hover:scale-110`}>
                      {iconMap[dept.icon] || <Stethoscope className="w-8 h-8" />}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-heading font-bold text-xl text-foreground mb-2 group-hover:text-primary transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed flex-1 mb-4">
                      {dept.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <Link
                        href={`/departments/${dept.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:gap-2 transition-all"
                      >
                        Learn More <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/book-appointment"
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover transition-colors"
                      >
                        <CalendarDays className="w-3.5 h-3.5" />
                        Book
                      </Link>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-accent to-primary-dark py-14">
        <div className="container-custom text-center">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold text-white mb-4">Need a Consultation?</h2>
            <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">Our specialists are ready to help. Book an appointment today.</p>
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-xl font-semibold transition-all hover:shadow-xl"
            >
              <CalendarDays className="w-5 h-5" />
              Book Appointment
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
