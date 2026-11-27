import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, Clock, ArrowLeft, ArrowRight } from "lucide-react";
import { RichText } from "@payloadcms/richtext-lexical/react";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import ScrollReveal from "@/components/shared/ScrollReveal";
import { getBlogPostBySlug } from "@/lib/payload";
import { getBlogPostSchema, getBreadcrumbSchema } from "@/lib/schema";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const categoryColors: Record<string, string> = {
  "pregnancy-tips": "bg-pink-100 text-pink-700",
  "child-health": "bg-green-100 text-green-700",
  "nutrition": "bg-amber-100 text-amber-700",
  "hospital-news": "bg-blue-100 text-blue-700",
  "general-health": "bg-purple-100 text-purple-700",
};

// Placeholder blog data for pre-CMS state
const placeholderPosts: Record<string, { title: string; category: string; categoryLabel: string; date: string; readTime: string; content: string }> = {
  "importance-of-prenatal-care": {
    title: "The Importance of Regular Prenatal Checkups",
    category: "pregnancy-tips",
    categoryLabel: "Pregnancy Tips",
    date: "November 20, 2026",
    readTime: "5 min read",
    content: `Regular prenatal checkups are one of the most important things you can do for yourself and your baby during pregnancy. These visits help your doctor monitor your health and your baby's development.\n\n## Why Are Prenatal Checkups Important?\n\nPrenatal care helps identify potential problems early, before they become serious. During these visits, your doctor will:\n\n- Monitor your blood pressure and weight\n- Check the baby's heartbeat and growth\n- Screen for gestational diabetes and other conditions\n- Discuss nutrition, exercise, and lifestyle\n- Address any concerns or symptoms you may have\n\n## Recommended Visit Schedule\n\n- **First Trimester (Weeks 1-12):** One visit per month\n- **Second Trimester (Weeks 13-27):** One visit per month\n- **Third Trimester (Weeks 28-36):** Every two weeks\n- **Final Month (Weeks 36-40):** Weekly visits\n\n## What to Expect at Your First Visit\n\nYour first prenatal visit is typically the longest. It includes a full medical history, physical exam, blood tests, and an ultrasound to confirm your due date.\n\nAt Gani Hospital, we make every effort to ensure prenatal visits are comfortable, informative, and reassuring for expectant mothers.`,
  },
  "newborn-care-tips": {
    title: "Essential Newborn Care Tips for First-Time Parents",
    category: "child-health",
    categoryLabel: "Child Health",
    date: "November 15, 2026",
    readTime: "7 min read",
    content: `Bringing a newborn home is an exciting but overwhelming experience. Here are some essential tips to help you care for your baby.\n\n## Feeding\n\nBreastfeeding is recommended for at least the first 6 months. Feed your baby on demand — usually every 2-3 hours. Look for hunger cues like rooting, sucking motions, and hand-to-mouth movements.\n\n## Sleep Safety\n\n- Always place your baby on their back to sleep\n- Use a firm, flat mattress with a fitted sheet\n- Keep the crib free of pillows, blankets, and toys\n- Room-share (but not bed-share) for the first 6 months\n\n## Umbilical Cord Care\n\nKeep the stump clean and dry. Fold diapers below the stump and avoid submerging in water until it falls off (usually 1-3 weeks).\n\n## When to Call the Doctor\n\nContact your pediatrician if your baby has:\n- A fever above 100.4°F (38°C)\n- Persistent vomiting or diarrhea\n- Difficulty breathing\n- Excessive crying that won't stop\n- Yellow skin or eyes (jaundice)`,
  },
  "nutrition-during-pregnancy": {
    title: "Nutrition Guide: What to Eat During Pregnancy",
    category: "nutrition",
    categoryLabel: "Nutrition",
    date: "November 10, 2026",
    readTime: "6 min read",
    content: `A balanced diet during pregnancy is crucial for your baby's development and your own health.\n\n## Essential Nutrients\n\n### Folic Acid\nPrevents neural tube defects. Found in leafy greens, lentils, and fortified cereals. Recommended: 400-800 mcg daily.\n\n### Iron\nSupports increased blood volume. Found in lean meats, spinach, and beans. Recommended: 27 mg daily.\n\n### Calcium\nBuilds baby's bones and teeth. Found in dairy products, fortified plant milks, and leafy greens. Recommended: 1000 mg daily.\n\n### DHA Omega-3\nSupports brain development. Found in fatty fish, walnuts, and flaxseeds.\n\n## Foods to Avoid\n\n- Raw or undercooked meats and eggs\n- Unpasteurized dairy products\n- High-mercury fish (shark, swordfish, king mackerel)\n- Excessive caffeine (limit to 200mg/day)\n- Alcohol\n\n## Sample Daily Meal Plan\n\n- **Breakfast:** Oatmeal with fruits and nuts\n- **Snack:** Yogurt with berries\n- **Lunch:** Grilled chicken salad with whole grain bread\n- **Snack:** Hummus with carrot sticks\n- **Dinner:** Lentil curry with rice and vegetables`,
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let title = slug.replace(/-/g, " ");
  try {
    const post = await getBlogPostBySlug(slug);
    if (post) title = post.title;
  } catch {
    const fallback = placeholderPosts[slug];
    if (fallback) title = fallback.title;
  }
  return {
    title,
    description: `Read "${title}" on the Gani Hospital health blog.`,
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;

  let post: Record<string, unknown> | null = null;
  try {
    post = await getBlogPostBySlug(slug) as Record<string, unknown> | null;
  } catch {
    // CMS not available
  }

  // Fallback to placeholder
  if (!post) {
    const fallback = placeholderPosts[slug];
    if (!fallback) notFound();
    post = {
      title: fallback.title,
      category: fallback.category,
      categoryLabel: fallback.categoryLabel,
      publishedDate: fallback.date,
      readTime: fallback.readTime,
      plainContent: fallback.content,
      featuredImage: null,
    };
  }

  const category = String(post.category || "");
  const categoryLabel = String(post.categoryLabel || category.replace(/-/g, " "));
  const postTitle = String(post.title);
  const publishedDate = post.publishedDate
    ? new Date(String(post.publishedDate)).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
    : "";
  const imageUrl = post.featuredImage && typeof post.featuredImage === "object" && (post.featuredImage as Record<string, unknown>).url
    ? String((post.featuredImage as Record<string, unknown>).url)
    : null;
  const plainContent = post.plainContent ? String(post.plainContent) : undefined;
  const richContent =
    post.content &&
    typeof post.content === "object" &&
    "root" in (post.content as Record<string, unknown>)
      ? (post.content as SerializedEditorState)
      : undefined;
  const readTime = post.readTime ? String(post.readTime) : "";

  const blogSchema = getBlogPostSchema({
    title: postTitle,
    slug,
    excerpt: plainContent ? plainContent.slice(0, 160) : undefined,
    publishedDate: post.publishedDate ? String(post.publishedDate) : undefined,
    category: String(post.category || ""),
  });
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: postTitle, url: `/blog/${slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-16 md:py-24">
        <div className="container-custom text-center max-w-3xl">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            <Link href="/blog" className="hover:text-white/80 transition-colors">Blog</Link>
            <span className="mx-2">›</span>
            Article
          </p>
          {category && (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold mb-4 ${categoryColors[category] || "bg-gray-100 text-gray-700"}`}>
              {categoryLabel}
            </span>
          )}
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            {postTitle}
          </h1>
          <div className="flex items-center justify-center gap-4 text-white/50 text-sm">
            {publishedDate && (
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {publishedDate}</span>
            )}
            {readTime && (
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {readTime}</span>
            )}
          </div>
        </div>
      </section>

      {/* Article */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom max-w-3xl">
          <ScrollReveal>
            {/* Featured Image */}
            {imageUrl ? (
              <div className="aspect-video rounded-2xl overflow-hidden relative mb-10 border border-border/50">
                <Image src={imageUrl} alt={postTitle} fill className="object-cover" />
              </div>
            ) : (
              <div className="aspect-video rounded-2xl bg-gradient-to-br from-primary-light to-cream mb-10 flex items-center justify-center border border-border/50">
                <span className="text-5xl">📝</span>
              </div>
            )}

            {/* Content */}
            <article className="bg-card rounded-2xl p-6 md:p-10 shadow-sm border border-border/50">
              {richContent ? (
                <div className="prose prose-sm max-w-none text-muted space-y-4 leading-relaxed">
                  <RichText data={richContent} />
                </div>
              ) : plainContent ? (
                <div className="prose prose-sm max-w-none text-muted">
                  {plainContent.split("\n\n").map((block, i) => {
                    if (block.startsWith("### ")) return <h3 key={i} className="font-heading font-bold text-lg text-foreground mt-6 mb-2">{block.replace("### ", "")}</h3>;
                    if (block.startsWith("## ")) return <h2 key={i} className="font-heading font-bold text-xl text-primary-dark mt-8 mb-3">{block.replace("## ", "")}</h2>;
                    if (block.startsWith("- ")) {
                      return (
                        <ul key={i} className="list-disc list-inside space-y-1 my-3">
                          {block.split("\n").map((line, j) => (
                            <li key={j} className="text-sm leading-relaxed">{line.replace("- ", "")}</li>
                          ))}
                        </ul>
                      );
                    }
                    return <p key={i} className="text-sm leading-relaxed mb-4">{block}</p>;
                  })}
                </div>
              ) : (
                <p className="text-muted text-sm text-center py-10">
                  Full article content will be available once published via the Admin Panel.
                </p>
              )}
            </article>

            {/* Back to Blog */}
            <div className="mt-10 flex justify-between">
              <Link href="/blog" className="inline-flex items-center gap-2 text-primary hover:text-primary-dark font-medium text-sm transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Blog
              </Link>
              <Link href="/book-appointment" className="inline-flex items-center gap-2 text-accent hover:text-accent-hover font-medium text-sm transition-colors">
                Book Appointment <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
