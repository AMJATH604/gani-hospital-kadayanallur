import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowRight, CalendarDays, Baby, Stethoscope, HeartHandshake,
  HeartPulse, Syringe, Ambulance,
} from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { getDepartmentBySlug } from "@/lib/payload";
import { DEPARTMENTS } from "@/lib/constants";
import { getDepartmentSchema, getBreadcrumbSchema } from "@/lib/schema";

type Props = { params: Promise<{ slug: string }> };

const iconMap: Record<string, React.ReactNode> = {
  Baby: <Baby className="w-10 h-10" />,
  Stethoscope: <Stethoscope className="w-10 h-10" />,
  HeartHandshake: <HeartHandshake className="w-10 h-10" />,
  HeartPulse: <HeartPulse className="w-10 h-10" />,
  Syringe: <Syringe className="w-10 h-10" />,
  Ambulance: <Ambulance className="w-10 h-10" />,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let name = slug.replace(/-/g, " ");
  try {
    const dept = await getDepartmentBySlug(slug);
    if (dept) name = dept.name;
  } catch {
    const fallback = DEPARTMENTS.find((d) => d.slug === slug);
    if (fallback) name = fallback.name;
  }
  return {
    title: `${name} Department`,
    description: `Learn about our ${name} department at Gani Hospital, Kadayanallur. Expert care with modern facilities.`,
  };
}

export default async function DepartmentDetailPage({ params }: Props) {
  const { slug } = await params;

  let dept: Record<string, unknown> | null = null;
  try {
    dept = await getDepartmentBySlug(slug) as Record<string, unknown> | null;
  } catch {
    // CMS not available — fall back
  }

  if (!dept) {
    const fallback = DEPARTMENTS.find((d) => d.slug === slug);
    if (!fallback) notFound();
    dept = {
      name: fallback.name,
      nameTa: fallback.nameTa,
      slug: fallback.slug,
      icon: fallback.icon,
      description: fallback.description,
      fullDescription: null,
      image: null,
    };
  }

  const icon = String(dept.icon || "Stethoscope");
  const deptName = String(dept.name);
  const deptNameTa = dept.nameTa ? String(dept.nameTa) : "";
  const deptDescription = String(dept.description || "");
  const imageUrl = dept.image && typeof dept.image === "object" && (dept.image as Record<string, unknown>).url
    ? String((dept.image as Record<string, unknown>).url)
    : null;

  const departmentSchema = getDepartmentSchema({
    name: deptName,
    slug: String(dept.slug || slug),
    description: deptDescription,
  });
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Departments", url: "/departments" },
    { name: deptName, url: `/departments/${slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(departmentSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            <Link href="/departments" className="hover:text-white/80 transition-colors">Departments</Link>
            <span className="mx-2">›</span>
            {deptName}
          </p>
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/10 text-white mb-6">
            {iconMap[icon] || <Stethoscope className="w-10 h-10" />}
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-2">
            {deptName}
          </h1>
          {deptNameTa && (
            <p className="text-white/50 text-lg">{deptNameTa}</p>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="bg-warm-white section-padding overflow-hidden">
        <div className="container-custom max-w-4xl">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Main Content */}
            <div className="lg:col-span-3">
              <ScrollReveal>
                <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border/50">
                  <h2 className="font-heading font-bold text-2xl text-primary-dark mb-4">
                    About This Department
                  </h2>
                  <div className="text-muted leading-relaxed space-y-4 text-sm">
                    <p>{deptDescription}</p>
                    {!dept.fullDescription && (
                      <>
                        <p>
                          At Gani Hospital, our {deptName} department is staffed by experienced specialists who are
                          committed to providing the highest standard of care. We combine clinical expertise with compassion
                          to ensure every patient receives personalized treatment.
                        </p>
                        <p>
                          Our facilities include modern equipment and a patient-friendly environment designed to make your
                          visit comfortable and reassuring.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </ScrollReveal>

              {/* Image */}
              <ScrollReveal delay={0.1}>
                <div className="mt-8 aspect-video rounded-2xl bg-gradient-to-br from-primary-light to-cream overflow-hidden relative border border-border/50">
                  {imageUrl ? (
                    <Image src={imageUrl} alt={deptName} fill className="object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-primary/20 mb-2">{iconMap[icon] || <Stethoscope className="w-12 h-12 mx-auto" />}</div>
                        <p className="text-primary/30 text-xs font-heading">Department photo via Admin Panel</p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-2 space-y-6">
              <ScrollReveal direction="right">
                <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                  <h3 className="font-heading font-bold text-foreground mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Link
                      href="/book-appointment"
                      className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-5 py-3 rounded-xl font-semibold text-sm transition-all"
                    >
                      <CalendarDays className="w-4 h-4" /> Book Appointment
                    </Link>
                    <Link
                      href="/doctors"
                      className="w-full inline-flex items-center justify-center gap-2 border-2 border-primary text-primary px-5 py-3 rounded-xl font-semibold text-sm hover:bg-primary hover:text-white transition-all"
                    >
                      View Our Doctors
                    </Link>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="right" delay={0.1}>
                <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
                  <h3 className="font-heading font-bold text-foreground mb-4">Other Departments</h3>
                  <div className="space-y-2">
                    {DEPARTMENTS.filter((d) => d.slug !== slug).slice(0, 5).map((d) => (
                      <Link
                        key={d.slug}
                        href={`/departments/${d.slug}`}
                        className="flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors py-1.5"
                      >
                        <ArrowRight className="w-3 h-3" /> {d.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-accent to-primary-dark py-14">
        <div className="container-custom text-center">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold text-white mb-4">Need a Consultation?</h2>
            <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">
              Our {deptName} specialists are ready to help.
            </p>
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-xl font-semibold transition-all hover:shadow-xl"
            >
              <CalendarDays className="w-5 h-5" /> Book Appointment
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
