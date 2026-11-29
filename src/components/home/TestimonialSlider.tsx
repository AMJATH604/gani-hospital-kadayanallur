"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

export interface HomeTestimonialItem {
  id: string | number;
  name: string;
  relation: string;
  rating: number;
  content: string;
}

const PLACEHOLDER_TESTIMONIALS: HomeTestimonialItem[] = [
  {
    id: 1,
    name: "Fatima S.",
    relation: "Mother of Ayaan",
    rating: 5,
    content:
      "The care I received at Gani Hospital was exceptional. Dr. Baseera Banu and the entire team made my delivery experience comfortable and stress-free. I'm truly grateful for their compassionate approach.",
  },
  {
    id: 2,
    name: "Priya R.",
    relation: "Mother of Kaviya",
    rating: 5,
    content:
      "From my first prenatal visit to delivery, Gani Hospital provided outstanding care. The modern facilities and caring staff made all the difference. I would highly recommend this hospital.",
  },
  {
    id: 3,
    name: "Meera K.",
    relation: "Mother of Arjun",
    rating: 5,
    content:
      "I had a high-risk pregnancy and was very nervous. The team at Gani Hospital, especially Dr. Baseera, gave me confidence throughout. Both my baby and I were in the safest hands.",
  },
];

interface TestimonialSliderProps {
  testimonials?: HomeTestimonialItem[];
  home?: PublicHomePage;
}

export default function TestimonialSlider({
  testimonials: cmsTestimonials,
  home,
}: TestimonialSliderProps) {
  const { t } = useLanguage();
  const [current, setCurrent] = useState(0);
  const testimonials =
    cmsTestimonials && cmsTestimonials.length > 0
      ? cmsTestimonials
      : PLACEHOLDER_TESTIMONIALS;

  const len = testimonials.length;
  const safeIndex = current % len;

  const next = useCallback(() => setCurrent((p) => (p + 1) % len), [len]);
  const prev = useCallback(
    () => setCurrent((p) => (p - 1 + len) % len),
    [len]
  );

  // Auto-advance every 6s
  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next]);

  const item = testimonials[safeIndex];

  return (
    <section className="bg-card section-padding overflow-hidden">
      <div className="container-custom">
        <SectionHeading
          label={t(home?.testimonialsLabel || "Patient Stories", home?.testimonialsLabelTa || "நோயாளிகள் கருத்து")}
          title={t(home?.testimonialsTitle || "What our patients say", home?.testimonialsTitleTa || "எங்கள் நோயாளிகள் என்ன சொல்கிறார்கள்")}
          subtitle={t(
            "Real stories from mothers who trusted us with their most precious moments.",
            "எங்களை நம்பிய தாய்மார்களின் உண்மையான அனுபவங்கள்."
          )}
        />

        <div className="max-w-2xl mx-auto relative">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={safeIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="text-center"
            >
              {/* Stars */}
              <div className="flex items-center justify-center gap-0.5 mb-5">
                {Array.from({ length: item.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-amber-400 fill-amber-400"
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="text-foreground text-lg md:text-xl leading-relaxed font-display italic mb-6">
                &ldquo;{item.content}&rdquo;
              </p>

              {/* Author */}
              <footer>
                <div className="w-10 h-10 rounded-full bg-primary-light mx-auto flex items-center justify-center mb-2">
                  <span className="text-primary font-bold font-heading text-sm">
                    {item.name[0]}
                  </span>
                </div>
                <p className="font-heading font-semibold text-foreground text-sm">
                  {item.name}
                </p>
                <p className="text-muted text-xs">{item.relation}</p>
              </footer>
            </motion.blockquote>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={prev}
              className="w-9 h-9 rounded-full border border-border hover:border-primary flex items-center justify-center transition-colors"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="w-4 h-4 text-primary" />
            </button>

            {/* Dots */}
            <div className="flex items-center gap-1.5">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === safeIndex
                      ? "w-6 bg-primary"
                      : "w-1.5 bg-primary/20 hover:bg-primary/40"
                  }`}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={next}
              className="w-9 h-9 rounded-full border border-border hover:border-primary flex items-center justify-center transition-colors"
              aria-label="Next testimonial"
            >
              <ChevronRight className="w-4 h-4 text-primary" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
