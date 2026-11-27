import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, MessageCircle, ExternalLink } from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import ContactForm from "@/components/contact/ContactForm";
import { HOSPITAL } from "@/lib/constants";
import { getPublicSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact Gani Hospital, ${HOSPITAL.location}. Phone, email, directions, and appointment booking. OPD: ${HOSPITAL.opdHours}. Emergency: ${HOSPITAL.emergencyHours}.`,
};

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();
  const phone = settings.phone || HOSPITAL.phone;
  const emergencyPhone = settings.emergencyPhone || HOSPITAL.emergencyPhone;
  const email = settings.email || HOSPITAL.email;
  const address = settings.address || HOSPITAL.address;
  const opdHours = settings.opdHours || HOSPITAL.opdHours;
  const emergencyHours = settings.emergencyHours || HOSPITAL.emergencyHours;
  const whatsapp = settings.whatsapp || HOSPITAL.whatsapp;
  const googleMapsUrl = settings.googleMapsUrl || HOSPITAL.googleMapsUrl;
  const embedUrl = settings.googleMapsEmbedUrl;

  const contactCards = [
    {
      icon: MapPin,
      title: "Our Address",
      lines: [address],
      action: { label: "Get Directions", href: googleMapsUrl, external: googleMapsUrl !== "#" },
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: Phone,
      title: "Phone",
      lines: [phone, `Emergency: ${emergencyPhone}`],
      action: { label: "Call Now", href: `tel:${phone}`, external: false },
      color: "bg-green-50 text-green-600",
    },
    {
      icon: Mail,
      title: "Email",
      lines: [email],
      action: { label: "Send Email", href: `mailto:${email}`, external: false },
      color: "bg-purple-50 text-purple-600",
    },
    {
      icon: Clock,
      title: "Working Hours",
      lines: [`OPD: ${opdHours}`, `Emergency: ${emergencyHours}`],
      action: { label: "Book Appointment", href: "/book-appointment", external: false },
      color: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-16 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Contact
          </p>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Get in Touch
          </h1>
          <p className="text-white/70 text-base sm:text-lg max-w-2xl mx-auto">
            We&apos;re here to help. Reach out to us for appointments, inquiries, or emergencies.
          </p>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactCards.map((card, i) => (
              <ScrollReveal key={card.title} delay={i * 0.08}>
                <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-all h-full flex flex-col">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${card.color} mb-4`}>
                    <card.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-semibold text-foreground mb-2">{card.title}</h3>
                  <div className="space-y-1 mb-4 flex-1">
                    {card.lines.map((line) => (
                      <p key={line} className="text-muted text-sm break-words">{line}</p>
                    ))}
                  </div>
                  {card.action.external ? (
                    <a
                      href={card.action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                    >
                      {card.action.label} →
                    </a>
                  ) : (
                    <Link
                      href={card.action.href}
                      className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                    >
                      {card.action.label} →
                    </Link>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form + Map */}
      <section className="bg-cream section-padding overflow-hidden">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            {/* Form */}
            <ScrollReveal direction="left">
              <ContactForm />
            </ScrollReveal>

            {/* Map */}
            <ScrollReveal direction="right">
              <div className="rounded-2xl overflow-hidden h-full min-h-[300px] sm:min-h-[450px] bg-primary-light border border-border/50">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title="Gani Hospital Location Map"
                    className="w-full h-full min-h-[300px] sm:min-h-[450px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full min-h-[300px] sm:min-h-[450px] flex items-center justify-center p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 mx-auto flex items-center justify-center mb-3">
                        <MapPin className="w-8 h-8 text-primary/40" />
                      </div>
                      <p className="text-primary/70 font-heading font-medium">Google Map</p>
                      <p className="text-primary/50 text-sm mt-1">
                        Paste the Google Maps Embed URL in Admin → Site Settings → Contact
                      </p>
                      {googleMapsUrl && googleMapsUrl !== "#" && (
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open in Google Maps
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="bg-gradient-to-r from-primary-dark to-primary py-12">
        <div className="container-custom">
          <ScrollReveal>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center justify-center gap-2 bg-white text-primary px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-lg w-full sm:w-auto"
              >
                <Phone className="w-5 h-5" />
                Call Now
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-lg w-full sm:w-auto"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp
              </a>
              <Link
                href="/book-appointment"
                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-lg w-full sm:w-auto"
              >
                Book Appointment
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
