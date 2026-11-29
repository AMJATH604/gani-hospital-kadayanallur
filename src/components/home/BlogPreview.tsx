"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import type { PublicHomePage } from "@/lib/home-page";
import { useLanguage } from "@/hooks/useLanguage";

export interface HomeBlogPostItem {
  id: string | number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}

const PLACEHOLDER_POSTS: HomeBlogPostItem[] = [
  {
    id: 1,
    slug: "importance-of-prenatal-care",
    title: "The Importance of Regular Prenatal Checkups",
    excerpt:
      "Regular prenatal visits are essential for monitoring your baby's development and ensuring a healthy pregnancy journey.",
    category: "Pregnancy Tips",
    date: "Nov 20, 2026",
    readTime: "5 min read",
    image: "/images/blog-prenatal.jpg",
  },
  {
    id: 2,
    slug: "newborn-care-tips",
    title: "Essential Newborn Care Tips for First-Time Parents",
    excerpt:
      "Welcoming your first baby? Here are expert tips on feeding, sleeping, and caring for your newborn.",
    category: "Child Health",
    date: "Nov 15, 2026",
    readTime: "7 min read",
    image: "/images/blog-newborn.jpg",
  },
  {
    id: 3,
    slug: "nutrition-during-pregnancy",
    title: "Nutrition Guide: What to Eat During Pregnancy",
    excerpt:
      "A balanced diet is crucial during pregnancy. Learn about essential nutrients and foods that support your baby's growth.",
    category: "Nutrition",
    date: "Nov 10, 2026",
    readTime: "6 min read",
    image: "/images/hero-maternity.jpg",
  },
];

const categoryColors: Record<string, string> = {
  "Pregnancy Tips": "bg-pink-100 text-pink-700",
  "Child Health": "bg-green-100 text-green-700",
  Nutrition: "bg-amber-100 text-amber-700",
  "Hospital News": "bg-blue-100 text-blue-700",
  "General Health": "bg-purple-100 text-purple-700",
};

interface BlogPreviewProps {
  posts?: HomeBlogPostItem[];
  home?: PublicHomePage;
}

export default function BlogPreview({ posts: cmsPosts, home }: BlogPreviewProps) {
  const { t } = useLanguage();
  const posts = cmsPosts && cmsPosts.length > 0 ? cmsPosts : PLACEHOLDER_POSTS;

  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <section className="bg-warm-white section-padding">
      <div className="container-custom">
        <SectionHeading
          label={t(home?.blogLabel || "Health Tips", home?.blogLabelTa || "ஆரோக்கிய குறிப்புகள்")}
          title={t(home?.blogTitle || "Latest Articles & Tips", home?.blogTitleTa || "சமீபத்திய கட்டுரைகள் & ஆலோசனைகள்")}
          subtitle={t(
            home?.blogSubtitle ||
              "Expert health advice from our doctors to help you through your pregnancy and parenting journey.",
            home?.blogSubtitleTa ||
              "கர்ப்பம் மற்றும் குழந்தை வளர்ப்பு குறித்த எங்கள் மருத்துவர்களின் ஆலோசனைகள்."
          )}
        />

        {/* Editorial Split: Featured Left + Balanced Stacked Cards Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured post */}
          {featured && (
            <Link href={`/blog/${featured.slug}`} className="lg:col-span-6 group block">
              <article className="bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-border/50 transition-all duration-300 h-full flex flex-col">
                <div className="aspect-[16/10] bg-primary-light relative overflow-hidden">
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${
                        categoryColors[featured.category] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {featured.category}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-xs text-muted mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {featured.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {featured.readTime}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-xl text-foreground mb-2 group-hover:text-primary transition-colors">
                    {featured.title}
                  </h3>
                  <p className="text-muted text-sm leading-relaxed flex-1">
                    {featured.excerpt}
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-primary text-sm font-semibold">
                    {t("Read More", "மேலும் வாசிக்க")}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </article>
            </Link>
          )}

          {/* Right column — stacked cards filling matching height */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {rest.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block flex-1"
              >
                <article className="flex flex-col sm:flex-row gap-4 bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-md border border-border/50 transition-all duration-300 p-4 h-full items-stretch">
                  <div className="w-full sm:w-44 aspect-video sm:aspect-auto sm:min-h-[140px] rounded-xl bg-primary-light relative overflow-hidden shrink-0">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            categoryColors[post.category] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {post.category}
                        </span>
                        <span className="text-[11px] text-muted shrink-0">
                          {post.readTime}
                        </span>
                      </div>
                      <h3 className="font-heading font-semibold text-base text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-1.5">
                        {post.title}
                      </h3>
                      <p className="text-muted text-sm leading-relaxed line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-muted">{post.date}</span>
                      <span className="inline-flex items-center gap-1 text-primary font-semibold">
                        {t("Read", "வாசிக்க")}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>

        <div className="text-center mt-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 border-2 border-primary text-primary px-6 py-2.5 rounded-xl font-semibold hover:bg-primary hover:text-white transition-all"
          >
            {t("View All Articles", "அனைத்து கட்டுரைகளும்")}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
