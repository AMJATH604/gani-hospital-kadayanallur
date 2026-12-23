import HeroSection from "@/components/home/HeroSection";
import TrustBar from "@/components/home/TrustBar";
import AboutPreview from "@/components/home/AboutPreview";
import DepartmentCards from "@/components/home/DepartmentCards";
import DoctorCarousel, { type HomeDoctorItem } from "@/components/home/DoctorCarousel";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import TestimonialSlider, { type HomeTestimonialItem } from "@/components/home/TestimonialSlider";
import CTABand from "@/components/home/CTABand";
import BlogPreview, { type HomeBlogPostItem } from "@/components/home/BlogPreview";
import FacilitiesAndFaq from "@/components/home/FacilitiesAndFaq";
import MaternityAndVaccineTools from "@/components/tools/MaternityAndVaccineTools";
import LocationMap from "@/components/home/LocationMap";
import { getDoctors, getTestimonials, getBlogPosts } from "@/lib/payload";
import { getPublicSiteSettings } from "@/lib/site-settings";
import { getPublicAboutPage } from "@/lib/about-page";
import { getPublicHomePage } from "@/lib/home-page";

export const dynamic = "force-dynamic";

const doctorPhotos: Record<string, string> = {
  "dr-baseera-banu": "/images/doctor-female.jpg",
  "dr-usman": "/images/doctor-male.jpg",
};

const categoryLabelMap: Record<string, string> = {
  "pregnancy-tips": "Pregnancy Tips",
  "child-health": "Child Health",
  "nutrition": "Nutrition",
  "hospital-news": "Hospital News",
  "general-health": "General Health",
};

const fallbackBlogImages = [
  "/images/blog-prenatal.jpg",
  "/images/blog-newborn.jpg",
  "/images/hero-maternity.jpg",
];

export default async function HomePage() {
  const [doctorsRes, testimonialsRes, blogRes, settingsRes, aboutRes, homeRes] = await Promise.allSettled([
    getDoctors(12),
    getTestimonials(true, 10),
    getBlogPosts(undefined, 3),
    getPublicSiteSettings(),
    getPublicAboutPage(),
    getPublicHomePage(),
  ]);
  const settings = settingsRes.status === "fulfilled" ? settingsRes.value : undefined;
  const about = aboutRes.status === "fulfilled" ? aboutRes.value : undefined;
  const home = homeRes.status === "fulfilled" ? homeRes.value : undefined;

  let doctors: HomeDoctorItem[] | undefined;
  if (doctorsRes.status === "fulfilled" && doctorsRes.value.length > 0) {
    doctors = doctorsRes.value.map((doc) => {
      const d = doc as unknown as Record<string, unknown>;
      const slug = String(d.slug);
      const photo = d.photo as Record<string, unknown> | undefined;
      return {
        slug,
        name: String(d.name),
        degrees: String(d.degrees || ""),
        specialization: String(d.specialization || ""),
        designation: String(d.designation || "Specialist Consultant"),
        photoUrl: photo && photo.url ? String(photo.url) : (doctorPhotos[slug] || "/images/doctor-female.jpg"),
      };
    });
  }

  let testimonials: HomeTestimonialItem[] | undefined;
  if (testimonialsRes.status === "fulfilled" && testimonialsRes.value.length > 0) {
    testimonials = testimonialsRes.value.map((doc) => {
      const d = doc as unknown as Record<string, unknown>;
      return {
        id: String(d.id),
        name: String(d.patientName || "Patient"),
        relation: String(d.relation || "Patient"),
        rating: Number(d.rating || 5),
        content: String(d.content || ""),
      };
    });
  }

  let blogPosts: HomeBlogPostItem[] | undefined;
  if (blogRes.status === "fulfilled" && blogRes.value.length > 0) {
    blogPosts = blogRes.value.map((doc, idx) => {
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
        readTime: d.readTime ? String(d.readTime) : "5 min read",
        image: featuredImage && featuredImage.url ? String(featuredImage.url) : fallbackBlogImages[idx % fallbackBlogImages.length],
      };
    });
  }

  return (
    <>
      <HeroSection settings={settings} home={home} />
      <TrustBar home={home} />
      <AboutPreview settings={settings} about={about} />
      <DepartmentCards home={home} />
      <DoctorCarousel doctors={doctors} home={home} />
      <WhyChooseUs home={home} />
      <TestimonialSlider testimonials={testimonials} home={home} />
      <CTABand settings={settings} home={home} />
      <BlogPreview posts={blogPosts} home={home} />
      <MaternityAndVaccineTools />
      <FacilitiesAndFaq home={home} />
      <LocationMap settings={settings} home={home} />
    </>
  );
}
