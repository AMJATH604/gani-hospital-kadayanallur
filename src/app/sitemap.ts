import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.ganihospital.in";

  // Static pages
  const staticPages = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1.0 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${baseUrl}/departments`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${baseUrl}/doctors`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${baseUrl}/services`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.7 },
    { url: `${baseUrl}/gallery`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.6 },
    { url: `${baseUrl}/book-appointment`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.9 },
  ];

  // Department detail pages
  const departmentSlugs = [
    "obstetrics-gynecology",
    "general-medicine",
    "pediatrics",
    "cardiology",
    "anesthesiology",
    "emergency",
  ];
  const departmentPages = departmentSlugs.map((slug) => ({
    url: `${baseUrl}/departments/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Doctor detail pages
  const doctorSlugs = ["dr-baseera-banu", "dr-usman"];
  const doctorPages = doctorSlugs.map((slug) => ({
    url: `${baseUrl}/doctors/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...departmentPages, ...doctorPages];
}
