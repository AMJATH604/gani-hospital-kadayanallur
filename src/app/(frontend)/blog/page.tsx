import type { Metadata } from "next";
import Link from "next/link";
import BlogList, { type BlogPostItem } from "@/components/blog/BlogList";
import { getBlogPosts } from "@/lib/payload";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Health Blog",
  description: "Expert health tips, pregnancy advice, and child care articles from the doctors at Gani Hospital, Kadayanallur.",
};

const categoryLabelMap: Record<string, string> = {
  "pregnancy-tips": "Pregnancy Tips",
  "child-health": "Child Health",
  "nutrition": "Nutrition",
  "hospital-news": "Hospital News",
  "general-health": "General Health",
};

const placeholderPosts: BlogPostItem[] = [
  { id: 1, slug: "importance-of-prenatal-care", title: "The Importance of Regular Prenatal Checkups", excerpt: "Regular prenatal visits are essential for monitoring your baby's development and ensuring a healthy pregnancy journey.", category: "Pregnancy Tips", date: "Nov 20, 2026", readTime: "5 min", imageUrl: "/images/blog-prenatal.jpg" },
  { id: 2, slug: "newborn-care-tips", title: "Essential Newborn Care Tips for First-Time Parents", excerpt: "Welcoming your first baby? Here are expert tips on feeding, sleeping, and caring for your newborn.", category: "Child Health", date: "Nov 15, 2026", readTime: "7 min", imageUrl: "/images/blog-newborn.jpg" },
  { id: 3, slug: "nutrition-during-pregnancy", title: "Nutrition Guide: What to Eat During Pregnancy", excerpt: "A balanced diet is crucial during pregnancy. Learn about essential nutrients that support your baby's growth.", category: "Nutrition", date: "Nov 10, 2026", readTime: "6 min", imageUrl: "/images/hero-maternity.jpg" },
  { id: 4, slug: "signs-of-labor", title: "Recognizing the Signs of Labor: When to Come to the Hospital", excerpt: "Understanding true vs false labor contractions and knowing when it's time to head to the hospital.", category: "Pregnancy Tips", date: "Nov 5, 2026", readTime: "4 min", imageUrl: "/images/hospital-nicu.jpg" },
  { id: 5, slug: "vaccination-schedule", title: "Complete Vaccination Schedule for Your Child (0-5 Years)", excerpt: "A comprehensive guide to all recommended vaccinations for your child from birth to age 5.", category: "Child Health", date: "Oct 30, 2026", readTime: "8 min", imageUrl: "/images/blog-newborn.jpg" },
  { id: 6, slug: "postpartum-recovery", title: "Postpartum Recovery: What to Expect After Delivery", excerpt: "A guide to physical and emotional recovery after childbirth, including tips for new mothers.", category: "Pregnancy Tips", date: "Oct 25, 2026", readTime: "6 min", imageUrl: "/images/gani-hospital-building.jpg" },
];

export default async function BlogPage() {
  let posts: BlogPostItem[] = placeholderPosts;

  try {
    const cmsPosts = await getBlogPosts(undefined, 30);
    if (cmsPosts && cmsPosts.length > 0) {
      posts = cmsPosts.map((doc) => {
        const d = doc as unknown as Record<string, unknown>;
        const rawCategory = String(d.category || "general-health");
        const featuredImage = d.featuredImage as Record<string, unknown> | undefined;
        return {
          id: String(d.id),
          slug: String(d.slug),
          title: String(d.title),
          excerpt: String(d.excerpt || ""),
          category: categoryLabelMap[rawCategory] || rawCategory,
          date: d.publishedDate
            ? new Date(String(d.publishedDate)).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })
            : "",
          readTime: d.readTime ? String(d.readTime) : "5 min",
          imageUrl: featuredImage && featuredImage.url ? String(featuredImage.url) : null,
        };
      });
    }
  } catch {
    // Fall back to placeholder posts
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-20 md:py-28">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Blog
          </p>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Health Tips & Articles
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto">
            Expert health advice from our doctors for your pregnancy and parenting journey.
          </p>
        </div>
      </section>

      <BlogList posts={posts} />
    </>
  );
}
