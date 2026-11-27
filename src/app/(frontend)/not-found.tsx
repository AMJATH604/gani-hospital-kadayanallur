import Link from "next/link";
import { Home, CalendarDays, Phone } from "lucide-react";
import { HOSPITAL } from "@/lib/constants";

export default function NotFound() {
  return (
    <>
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20">
        <div className="container-custom text-center">
          <h1 className="font-display text-6xl md:text-8xl font-bold text-white mb-2">404</h1>
          <p className="text-white/70 text-xl">Page Not Found</p>
        </div>
      </section>

      <section className="bg-warm-white section-padding">
        <div className="container-custom max-w-lg text-center">
          <div className="bg-card rounded-2xl p-10 shadow-sm border border-border/50">
            <div className="w-20 h-20 rounded-full bg-blush mx-auto flex items-center justify-center mb-6">
              <span className="text-4xl">🏥</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-primary-dark mb-3">
              Oops! This Page Doesn&apos;t Exist
            </h2>
            <p className="text-muted mb-8">
              The page you&apos;re looking for might have been moved or doesn&apos;t exist.
              Let us help you find what you need.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all"
              >
                <Home className="w-4 h-4" /> Go Home
              </Link>
              <Link
                href="/book-appointment"
                className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all"
              >
                <CalendarDays className="w-4 h-4" /> Book Appointment
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t border-border/50">
              <p className="text-muted text-sm mb-2">Need immediate help?</p>
              <a
                href={`tel:${HOSPITAL.phone}`}
                className="inline-flex items-center gap-2 text-primary font-semibold hover:text-primary-dark transition-colors"
              >
                <Phone className="w-4 h-4" /> Call {HOSPITAL.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
