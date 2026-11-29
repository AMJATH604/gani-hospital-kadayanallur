"use client";

import { STATS } from "@/lib/constants";
import type { PublicHomePage } from "@/lib/home-page";
import AnimatedCounter from "@/components/shared/AnimatedCounter";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { useLanguage } from "@/hooks/useLanguage";
import {
  Building2,
  Baby,
  BedDouble,
  Clock,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  Building2: <Building2 className="w-7 h-7" />,
  Baby: <Baby className="w-7 h-7" />,
  BedDouble: <BedDouble className="w-7 h-7" />,
  Clock: <Clock className="w-7 h-7" />,
};

interface TrustBarProps {
  home?: PublicHomePage;
}

export default function TrustBar({ home }: TrustBarProps) {
  const { t } = useLanguage();
  const stats = home?.stats && home.stats.length > 0 ? home.stats : STATS;

  return (
    <section className="relative -mt-1 bg-gradient-to-r from-primary-dark via-primary to-primary-dark py-10 md:py-14">
      <div className="container-custom">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {stats.map((stat, i) => (
            <ScrollReveal key={`${stat.label}-${i}`} delay={i * 0.1}>
              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 text-white mb-3 transition-transform group-hover:scale-110">
                  {iconMap[stat.icon] || iconMap.Building2}
                </div>
                <div className="text-3xl md:text-4xl font-bold text-white font-display mb-1">
                  <AnimatedCounter target={stat.number} />
                </div>
                <p className="text-white/70 text-sm font-medium font-heading">
                  {t(stat.label, stat.labelTa)}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
