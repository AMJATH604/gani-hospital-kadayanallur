"use client";

import { useState } from "react";
import Image from "next/image";
import { Images } from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";
import GalleryLightbox from "@/components/gallery/GalleryLightbox";

export interface GalleryItem {
  id: string | number;
  caption: string;
  category: string;
  src: string;
}

const categories = ["All", "Infrastructure", "Equipment", "Staff", "Events"];

const defaultGalleryImages: GalleryItem[] = [
  {
    id: 1,
    caption: "Gani Hospital — Main Building, Kadayanallur",
    category: "Infrastructure",
    src: "/images/gani-hospital-building.jpg",
  },
  {
    id: 2,
    caption: "Modern Neonatal Intensive Care Unit (NICU)",
    category: "Equipment",
    src: "/images/hospital-nicu.jpg",
  },
  {
    id: 3,
    caption: "Maternity Consultation & Prenatal Care",
    category: "Staff",
    src: "/images/hero-maternity.jpg",
  },
  {
    id: 4,
    caption: "Prenatal Ultrasound & Monitoring",
    category: "Equipment",
    src: "/images/blog-prenatal.jpg",
  },
  {
    id: 5,
    caption: "Newborn Care & Nursery",
    category: "Events",
    src: "/images/blog-newborn.jpg",
  },
  {
    id: 6,
    caption: "Dr. Baseera Banu — Chief Consultant (OB/GYN)",
    category: "Staff",
    src: "/images/doctor-female.jpg",
  },
  {
    id: 7,
    caption: "Dr. Usman — Medical Director",
    category: "Staff",
    src: "/images/doctor-male.jpg",
  },
];

interface GalleryGridProps {
  cmsImages?: GalleryItem[];
}

export default function GalleryGrid({ cmsImages }: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const images = cmsImages && cmsImages.length > 0 ? cmsImages : defaultGalleryImages;

  const filtered = activeCategory === "All"
    ? images
    : images.filter((img) => img.category.toLowerCase() === activeCategory.toLowerCase());

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      {/* Filter Tabs */}
      <section className="bg-warm-white pt-10">
        <div className="container-custom">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat
                    ? "bg-primary text-white shadow-md"
                    : "bg-card border border-border text-muted hover:border-primary hover:text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((img, i) => (
              <ScrollReveal key={img.id} delay={i * 0.05}>
                <button
                  onClick={() => openLightbox(i)}
                  className="group relative aspect-[4/3] bg-primary-light rounded-2xl overflow-hidden cursor-pointer border border-border/50 w-full text-left shadow-sm hover:shadow-xl transition-all"
                >
                  <Image
                    src={img.src}
                    alt={img.caption}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Bottom caption + hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/80 via-primary-dark/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                    <div className="self-start">
                      <span className="inline-block text-[11px] font-medium bg-white/90 text-primary-dark px-2.5 py-0.5 rounded-full capitalize">
                        {img.category}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-white text-sm font-heading font-medium line-clamp-1">
                        {img.caption}
                      </p>
                      <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                        <Images className="w-4 h-4 text-white" />
                      </span>
                    </div>
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>

          <div className="text-center mt-10">
            <p className="text-muted text-sm">
              Upload additional hospital photos via the{" "}
              <span className="text-primary font-medium">Admin Panel</span> anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <GalleryLightbox
        images={filtered}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </>
  );
}
