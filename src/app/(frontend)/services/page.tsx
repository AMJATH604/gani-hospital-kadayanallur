import type { Metadata } from "next";
import Link from "next/link";
import {
  Baby, Scissors, ShieldAlert, HeartPulse, Heart, Monitor, SmilePlus,
  Syringe, ScanLine, Sparkles, FlaskConical, Ambulance, CalendarDays,
  CheckCircle2, Phone, BedDouble, MessageCircle,
} from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { SERVICES, formatWhatsAppNumber } from "@/lib/constants";
import { getServices } from "@/lib/payload";
import { getPublicSiteSettings } from "@/lib/site-settings";
import MaternityAndVaccineTools from "@/components/tools/MaternityAndVaccineTools";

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
  const settings = await getPublicSiteSettings();
  const phone = settings.phone;
  const whatsapp = formatWhatsAppNumber(settings.whatsapp, phone);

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

      {/* Maternity Delivery Care & Room Options */}
      <section className="bg-cream section-padding">
        <div className="container-custom space-y-16">
          {/* Delivery Care */}
          <div>
            <SectionHeading
              label="Maternity Care"
              title="Normal & C-Section Delivery Care"
              subtitle="Safe, family-centered delivery support backed by experienced specialists and 24/7 NICU readiness."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {[
                {
                  badge: "Natural Birth Support",
                  title: "Normal Delivery Care",
                  description:
                    "Continuous labor monitoring and gentle maternal support led by our OB-GYN team.",
                  points: [
                    "24/7 labor ward & fetal heartbeat monitoring",
                    "Obstetrician & trained maternity nursing team",
                    "Immediate newborn checkup & breastfeeding support",
                    "24/7 NICU standby if baby needs extra care",
                  ],
                },
                {
                  badge: "Surgical & High-Risk Care",
                  title: "C-Section Delivery Care",
                  description:
                    "Planned and emergency cesarean care in our equipped operation theater with full surgical backup.",
                  points: [
                    "Experienced OB-GYN & dedicated anesthesiologist support",
                    "Sterile operation theater with modern monitoring",
                    "Post-operative recovery care for mother & baby",
                    "Immediate neonatal assessment & NICU availability",
                  ],
                },
              ].map((plan) => (
                <div
                  key={plan.title}
                  className="bg-card rounded-2xl p-6 sm:p-7 border border-border/50 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block text-xs font-semibold text-accent bg-blush px-3 py-1 rounded-full mb-3">
                      {plan.badge}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-primary-dark mb-2">
                      {plan.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed mb-5">
                      {plan.description}
                    </p>
                    <ul className="space-y-2.5 mb-6">
                      {plan.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-sm text-foreground/85">
                          <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-border/40 flex flex-wrap gap-3">
                    <a
                      href={`tel:${phone}`}
                      className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <Phone className="w-4 h-4" /> Call for Estimate
                    </a>
                    <a
                      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                        `Hello Gani Hospital, I'd like to know details and estimate for ${plan.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-border hover:border-primary text-foreground px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Room Options */}
          <div>
            <SectionHeading
              label="Inpatient Stay"
              title="Comfortable Room Options"
              subtitle="Clean, peaceful recovery spaces across our 30-bed facility designed for mother, baby, and family."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              {[
                {
                  title: "General Ward",
                  subtitle: "Clean, well-ventilated shared maternity ward",
                  points: [
                    "24/7 nursing & round-the-clock doctor rounds",
                    "Hygienic beds with bedside monitoring",
                    "Affordable care for routine recovery",
                  ],
                },
                {
                  title: "AC Private Room",
                  subtitle: "Quiet, private suite for mother & family",
                  points: [
                    "Private air-conditioned room with attached bathroom",
                    "Dedicated space for a family attendant",
                    "24/7 nursing care & peaceful recovery environment",
                  ],
                },
              ].map((room) => (
                <div
                  key={room.title}
                  className="bg-card rounded-2xl p-6 sm:p-7 border border-border/50 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                        <BedDouble className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-primary-dark">
                          {room.title}
                        </h3>
                        <p className="text-muted text-xs sm:text-sm">{room.subtitle}</p>
                      </div>
                    </div>
                    <ul className="space-y-2.5 mt-4 mb-5">
                      {room.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 text-sm text-foreground/85">
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-muted pt-3 border-t border-border/40">
                    Call reception at{" "}
                    <a href={`tel:${phone}`} className="text-primary font-semibold hover:underline">
                      {phone}
                    </a>{" "}
                    for room availability &amp; current tariff.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Pregnancy Due Date & Vaccine Calculators */}
      <MaternityAndVaccineTools />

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
