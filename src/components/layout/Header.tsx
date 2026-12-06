"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, ChevronDown } from "lucide-react";
import { NAV_LINKS, HOSPITAL } from "@/lib/constants";
import type { PublicSiteSettings } from "@/lib/site-settings";
import LanguageToggle from "@/components/shared/LanguageToggle";
import HospitalLogo from "@/components/shared/HospitalLogo";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/lib/utils";

interface HeaderProps {
  settings?: PublicSiteSettings;
}

export default function Header({ settings }: HeaderProps) {
  const hospitalName = settings?.hospitalName || HOSPITAL.name;
  const phone = settings?.phone || HOSPITAL.phone;
  const opdHours = settings?.opdHours || HOSPITAL.opdHours;
  const emergencyHours = settings?.emergencyHours || HOSPITAL.emergencyHours;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  return (
    <>
      {/* Top Bar */}
      <div className="bg-primary-dark text-white text-sm hidden md:block">
        <div className="container-custom flex items-center justify-between py-2">
          <div className="flex items-center gap-6">
            <a href={`tel:${phone}`} className="flex items-center gap-1.5 hover:text-primary-light transition-colors">
              <Phone className="w-3.5 h-3.5" />
              <span>{phone}</span>
            </a>
            <span className="text-primary-light/50">|</span>
            <span className="text-primary-light/80">{t("OPD", "OP நேரம்")}: {opdHours}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-primary-light/80">{t("Emergency", "அவசரம்")}: {emergencyHours}</span>
            <span className="text-primary-light/50">|</span>
            <LanguageToggle variant="dark" />
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-md py-2"
            : "bg-white py-3"
        )}
      >
        <div className="container-custom flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <HospitalLogo className="w-11 h-11 transition-transform group-hover:scale-105 shrink-0" />
            <div className="flex flex-col">
              <span className="font-heading font-bold text-primary-dark text-lg leading-tight tracking-tight">
                {hospitalName}
              </span>
              <span className="text-[10px] text-muted uppercase tracking-[0.15em] font-medium">
                {t(HOSPITAL.subtitle, "மகப்பேறு & குழந்தை நல மருத்துவம்")}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <div
                key={link.href}
                className="relative"
                onMouseEnter={() =>
                  "children" in link ? setActiveDropdown(link.href) : null
                }
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  href={link.href}
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground/80 hover:text-primary transition-colors rounded-lg hover:bg-primary-light/50"
                >
                  {t(link.label, link.labelTa)}
                  {"children" in link && (
                    <ChevronDown className="w-3.5 h-3.5 text-muted" />
                  )}
                </Link>

                {/* Dropdown */}
                {"children" in link && (
                  <AnimatePresence>
                    {activeDropdown === link.href && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-1 w-[440px] bg-white rounded-xl shadow-xl border border-border/50 p-2 grid grid-cols-2 gap-1 z-50"
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block px-3 py-2 rounded-lg text-sm text-foreground/80 hover:text-primary hover:bg-primary-light/30 transition-colors"
                          >
                            {t(child.label, child.labelTa)}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            ))}
          </nav>

          {/* CTA + Mobile Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Compact Language Switcher visible on Mobile */}
            <div className="md:hidden">
              <LanguageToggle />
            </div>

            <Link
              href="/book-appointment"
              className="hidden sm:inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:shadow-lg hover:shadow-accent/20 active:scale-[0.98]"
            >
              {t("Book Appointment", "முன்பதிவு")}
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 hover:bg-primary-light/50 rounded-lg transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 text-primary-dark" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-primary-dark/50 backdrop-blur-sm z-50"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 h-full w-[85%] max-w-sm bg-white z-50 shadow-2xl overflow-y-auto"
            >
              <div className="p-6">
                {/* Close + Logo */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-2.5">
                    <HospitalLogo className="w-9 h-9 shrink-0" />
                    <span className="font-heading font-bold text-primary-dark">
                      {hospitalName}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Language Toggle (mobile) */}
                <div className="mb-6">
                  <LanguageToggle />
                </div>

                {/* Nav Links */}
                <nav className="space-y-1">
                  {NAV_LINKS.map((link, i) => (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block px-4 py-3 text-foreground/80 hover:text-primary hover:bg-primary-light/30 rounded-lg transition-colors font-medium"
                      >
                        {t(link.label, link.labelTa)}
                      </Link>
                      {"children" in link && (
                        <div className="ml-4 mt-1 space-y-1">
                          {link.children.map((child) => (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="block px-4 py-2 text-sm text-muted hover:text-primary hover:bg-primary-light/20 rounded-lg transition-colors"
                            >
                              {t(child.label, child.labelTa)}
                            </Link>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </nav>

                {/* CTA */}
                <div className="mt-8 space-y-3">
                  <Link
                    href="/book-appointment"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-xl font-semibold transition-all w-full"
                  >
                    {t("Book Appointment", "முன்பதிவு செய்யுங்கள்")}
                  </Link>
                  <a
                    href={`tel:${phone}`}
                    className="flex items-center justify-center gap-2 border-2 border-primary text-primary px-6 py-3 rounded-xl font-semibold transition-all w-full hover:bg-primary hover:text-white"
                  >
                    <Phone className="w-4 h-4" />
                    {t("Call Now", "அழைக்கவும்")}
                  </a>
                </div>

                {/* Info */}
                <div className="mt-8 pt-6 border-t border-border">
                  <p className="text-sm text-muted mb-1">{t("Emergency", "அவசரம்")}: {emergencyHours}</p>
                  <p className="text-sm text-muted">{t("OPD", "OP நேரம்")}: {opdHours}</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
