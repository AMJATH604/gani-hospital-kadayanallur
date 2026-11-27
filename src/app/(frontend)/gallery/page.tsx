import type { Metadata } from "next";
import Link from "next/link";
import GalleryGrid, { type GalleryItem } from "@/components/gallery/GalleryGrid";
import { getGalleryImages } from "@/lib/payload";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Explore Gani Hospital's facilities, infrastructure, and events through our photo gallery.",
};

export default async function GalleryPage() {
  let cmsImages: GalleryItem[] | undefined;

  try {
    const docs = await getGalleryImages(undefined, 50);
    if (docs && docs.length > 0) {
      const mapped = docs
        .map((doc) => {
          const d = doc as unknown as Record<string, unknown>;
          const img = d.image as Record<string, unknown> | undefined;
          if (!img || !img.url) return null;
          return {
            id: String(d.id),
            caption: String(d.caption || d.title || "Hospital Photo"),
            category: String(d.category || "Infrastructure"),
            src: String(img.url),
          };
        })
        .filter(Boolean) as GalleryItem[];

      if (mapped.length > 0) {
        cmsImages = mapped;
      }
    }
  } catch {
    // Fall back to default gallery images
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Gallery
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Our Hospital Gallery
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Take a visual tour of our modern facilities and dedicated team.
          </p>
        </div>
      </section>

      {/* Gallery with interactive filters + lightbox */}
      <GalleryGrid cmsImages={cmsImages} />
    </>
  );
}
