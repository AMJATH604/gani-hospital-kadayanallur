import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Heart,
  Shield,
  Award,
  Users,
  BookOpen,
  CalendarDays,
  Target,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { HOSPITAL } from "@/lib/constants";
import { getPublicAboutPage } from "@/lib/about-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about Gani Hospital — a trusted maternity and child healthcare hospital in ${HOSPITAL.location}, founded in ${HOSPITAL.founded} by Dr. Baseera Banu and Dr. Usman.`,
};

const valueIconMap: Record<string, LucideIcon> = {
  Heart,
  Shield,
  Award,
  Users,
  BookOpen,
  Target,
  Sparkles,
};

export default async function AboutPage() {
  const about = await getPublicAboutPage();

  return (
    <>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">
              Home
            </Link>
            <span className="mx-2">›</span>
            About Us
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            {about.heroTitle}
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            {about.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-warm-white section-padding overflow-hidden">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <ScrollReveal direction="left">
              <div className="relative">
                <div className="aspect-[4/3] rounded-2xl bg-primary-light overflow-hidden shadow-xl border border-border/50 relative">
                  <Image
                    src={about.storyImageUrl}
                    alt="Gani Hospital Building in Kadayanallur"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-accent/10 rounded-2xl -z-10" />
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right">
              <SectionHeading
                label={about.storyLabel}
                title={about.storyTitle}
                align="left"
                className="mb-6"
              />
              <div className="space-y-4 text-muted leading-relaxed">
                <p>{about.storyParagraph1}</p>
                <p>{about.storyParagraph2}</p>
                {about.storyQuote && (
                  <p>
                    Every day, we renew our commitment to our founding principle:{" "}
                    <em className="text-primary font-medium">
                      &ldquo;{about.storyQuote}&rdquo;
                    </em>
                  </p>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-cream section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <ScrollReveal delay={0}>
              <div className="bg-card rounded-2xl p-8 shadow-sm border border-border/50 h-full">
                <div className="w-14 h-14 rounded-2xl bg-primary-light text-primary flex items-center justify-center mb-5">
                  <Target className="w-7 h-7" />
                </div>
                <h3 className="font-display text-2xl font-bold text-primary-dark mb-3">
                  {about.missionTitle}
                </h3>
                <p className="text-muted leading-relaxed">
                  {about.missionText}
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <div className="bg-card rounded-2xl p-8 shadow-sm border border-border/50 h-full">
                <div className="w-14 h-14 rounded-2xl bg-blush text-accent flex items-center justify-center mb-5">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="font-display text-2xl font-bold text-primary-dark mb-3">
                  {about.visionTitle}
                </h3>
                <p className="text-muted leading-relaxed">
                  {about.visionText}
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <SectionHeading
            label="Our Journey"
            title={about.timelineHeading}
          />
          <div className="max-w-3xl mx-auto">
            {about.timeline.map((item, i) => (
              <ScrollReveal key={`${item.year}-${i}`} delay={i * 0.08}>
                <div className="flex gap-6 mb-8 last:mb-0">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold font-heading text-sm shrink-0">
                      {item.year}
                    </div>
                    {i < about.timeline.length - 1 && (
                      <div className="w-0.5 flex-1 bg-primary/20 mt-2" />
                    )}
                  </div>
                  <div className="pb-8">
                    <h4 className="font-heading font-semibold text-lg text-foreground mb-1">
                      {item.title}
                    </h4>
                    <p className="text-muted text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="bg-primary-light/30 section-padding">
        <div className="container-custom">
          <SectionHeading label="Our Values" title={about.valuesHeading} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {about.values.map((value, i) => {
              const Icon = valueIconMap[value.icon] || Heart;
              return (
                <ScrollReveal key={`${value.title}-${i}`} delay={i * 0.08}>
                  <div className="bg-card rounded-2xl p-6 text-center shadow-sm border border-border/50 hover:shadow-md transition-all h-full">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-light text-primary mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="font-heading font-semibold text-foreground mb-2">
                      {value.title}
                    </h4>
                    <p className="text-muted text-sm leading-relaxed">
                      {value.description}
                    </p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Founders */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <SectionHeading
            label="Our Founders"
            title={about.foundersHeading}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {about.founders.map((doc, i) => (
              <ScrollReveal key={`${doc.slug}-${i}`} delay={i * 0.1}>
                <div className="bg-card rounded-2xl overflow-hidden shadow-sm border border-border/50">
                  <div className="aspect-[4/3] bg-primary-light relative overflow-hidden">
                    <Image
                      src={doc.photoUrl}
                      alt={`${doc.name} — ${doc.designation}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-xl font-bold text-foreground">
                      {doc.name}
                    </h3>
                    <p className="text-primary font-medium text-sm mb-1">
                      {doc.degrees}
                    </p>
                    <p className="text-muted text-sm mb-3">
                      {doc.designation}
                    </p>
                    <Link
                      href={`/doctors/${doc.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:gap-2 transition-all"
                    >
                      View Full Profile <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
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
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
              {about.ctaTitle}
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">
              {about.ctaSubtitle}
            </p>
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-xl font-semibold text-base transition-all hover:shadow-xl"
            >
              <CalendarDays className="w-5 h-5" />
              {about.ctaButtonText}
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
