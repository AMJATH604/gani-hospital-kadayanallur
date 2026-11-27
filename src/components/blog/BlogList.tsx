"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Clock, ArrowRight, Search } from "lucide-react";
import ScrollReveal from "@/components/shared/ScrollReveal";

export interface BlogPostItem {
  id: string | number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  imageUrl?: string | null;
}

const categories = ["All", "Pregnancy Tips", "Child Health", "Nutrition", "Hospital News"];

const categoryColors: Record<string, string> = {
  "Pregnancy Tips": "bg-pink-100 text-pink-700",
  "Child Health": "bg-green-100 text-green-700",
  "Nutrition": "bg-amber-100 text-amber-700",
  "Hospital News": "bg-blue-100 text-blue-700",
  "General Health": "bg-purple-100 text-purple-700",
};

interface BlogListProps {
  posts: BlogPostItem[];
}

export default function BlogList({ posts }: BlogListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory = activeCategory === "All" || post.category === activeCategory;
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [posts, searchQuery, activeCategory]);

  return (
    <>
      {/* Search + Filters */}
      <section className="bg-warm-white pt-10">
        <div className="container-custom">
          {/* Search */}
          <div className="max-w-md mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search articles"
                className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat
                    ? "bg-primary text-white"
                    : "bg-card border border-border text-muted hover:border-primary hover:text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted text-base mb-4">No articles matched your search.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="text-primary font-medium text-sm hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post, i) => (
                <ScrollReveal key={post.id} delay={i * 0.06}>
                  <Link href={`/blog/${post.slug}`}>
                    <article className="group bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-lg border border-border/50 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
                      <div className="aspect-video bg-gradient-to-br from-primary-light to-cream relative overflow-hidden">
                        {post.imageUrl ? (
                          <Image src={post.imageUrl} alt={post.title} fill className="object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-3xl">📝</span>
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${categoryColors[post.category] || "bg-gray-100 text-gray-700"}`}>
                            {post.category}
                          </span>
                        </div>
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex items-center gap-3 text-xs text-muted mb-3">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{post.date}</span>
                          {post.readTime && (
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}</span>
                          )}
                        </div>
                        <h3 className="font-heading font-semibold text-base text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-muted text-sm leading-relaxed line-clamp-2 flex-1">{post.excerpt}</p>
                        <div className="mt-4 flex items-center gap-1 text-primary text-sm font-medium">
                          Read More <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </article>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
