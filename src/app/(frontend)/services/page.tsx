import type { Metadata } from "next";
import Link from "next/link";
import {
  Baby, Scissors, ShieldAlert, HeartPulse, Heart, Monitor, SmilePlus,
  Syringe, ScanLine, Sparkles, FlaskConical, Ambulance, CalendarDays,
} from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { SERVICES } from "@/lib/constants";
import { getServices } from "@/lib/payload";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Services",
  description: "Comprehensive maternity and child healthcare services at Gani Hospital — Normal Delivery, C-Section, NICU, Prenatal Care, Vaccination, and more.",
};

const iconMap: Record<string, React.ReactNode> = {
  Baby: <Baby className="w-7 h-7" />,
  Scissors: <Scissors className="w-7 h-7" />,
  ShieldAlert: <ShieldAlert className="w-7 h-7" />,
  HeartPulse: <HeartPulse className="w-7 h-7" />,
  Heart: <Heart className="w-7 h-7" />,
  Monitor: <Monitor className="w-7 h-7" />,
  SmilePlus: <SmilePlus className="w-7 h-7" />,
  Syringe: <Syringe className="w-7 h-7" />,
  ScanLine: <ScanLine className="w-7 h-7" />,
  Sparkles: <Sparkles className="w-7 h-7" />,
  FlaskConical: <FlaskConical className="w-7 h-7" />,
  Ambulance: <Ambulance className="w-7 h-7" />,
};

const serviceColors = [
  "bg-pink-50 text-pink-600",
  "bg-blue-50 text-blue-600",
  "bg-red-50 text-red-600",
  "bg-purple-50 text-purple-600",
  "bg-green-50 text-green-600",
  "bg-cyan-50 text-cyan-600",
  "bg-amber-50 text-amber-600",
  "bg-indigo-50 text-indigo-600",
  "bg-teal-50 text-teal-600",
  "bg-rose-50 text-rose-600",
  "bg-lime-50 text-lime-600",
  "bg-orange-50 text-orange-600",
];

export default async function ServicesPage() {
  let services: Array<{ name: string; icon: string; shortDescription?: string }> = SERVICES.map((s) => ({
    name: s.name,
    icon: s.icon,
  }));

  try {
    const cmsServices = await getServices(50);
    if (cmsServices && cmsServices.length > 0) {
      services = cmsServices.map((doc) => {
        const d = doc as unknown as Record<string, unknown>;
        return {
          name: String(d.name),
          icon: String(d.icon || "HeartPulse"),
          shortDescription: d.shortDescription ? String(d.shortDescription) : undefined,
        };
      });
    }
  } catch {
    // Fallback to SERVICES
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Services
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Our Services
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Comprehensive maternity and child healthcare services under one roof.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <SectionHeading
            label="What We Offer"
            title="Complete Care for Mother & Child"
            subtitle="From prenatal checkups to neonatal intensive care, we provide a full spectrum of maternity and child health services."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {services.map((service, i) => (
              <ScrollReveal key={service.name} delay={i * 0.05}>
                <div className="group bg-card rounded-2xl p-6 shadow-sm hover:shadow-lg border border-border/50 transition-all duration-300 hover:-translate-y-1 text-center h-full flex flex-col items-center">
                  <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl ${serviceColors[i % serviceColors.length]} mb-4 transition-transform group-hover:scale-110`}>
                    {iconMap[service.icon] || <HeartPulse className="w-7 h-7" />}
                  </div>
                  <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors mb-1.5">
                    {service.name}
                  </h3>
                  {service.shortDescription && (
                    <p className="text-muted text-xs leading-relaxed">
                      {service.shortDescription}
                    </p>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-dark to-primary py-14">
        <div className="container-custom text-center">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold text-white mb-4">Need Any of Our Services?</h2>
            <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">Book an appointment with our specialists today.</p>
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-xl font-semibold transition-all hover:shadow-xl"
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
