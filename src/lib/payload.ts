import { getPayload, type Where } from "payload";
import config from "@payload-config";

/**
 * Get a cached Payload instance for server-side data fetching.
 * Use this in Server Components and Server Actions.
 */
export async function getPayloadClient() {
  return getPayload({ config });
}

/**
 * Fetch site settings from the Payload CMS global.
 */
export async function getSiteSettings() {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "site-settings" });
}

/**
 * Fetch About Us page content from the Payload CMS global.
 */
export async function getAboutPage() {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "about-page", depth: 2 });
}

/**
 * Fetch Home / Landing page content from the Payload CMS global.
 */
export async function getHomePage() {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "home-page" });
}

/**
 * Fetch all active doctors, sorted by display order.
 */
export async function getDoctors(limit = 20) {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "doctors",
    where: { isActive: { equals: true } },
    sort: "order",
    limit,
  });
  return result.docs;
}

/**
 * Fetch a single doctor by slug.
 */
export async function getDoctorBySlug(slug: string) {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "doctors",
    where: { slug: { equals: slug }, isActive: { equals: true } },
    limit: 1,
  });
  return result.docs[0] || null;
}

/**
 * Fetch all departments, sorted by display order.
 */
export async function getDepartments(limit = 20) {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "departments",
    sort: "order",
    limit,
  });
  return result.docs;
}

/**
 * Fetch a single department by slug.
 */
export async function getDepartmentBySlug(slug: string) {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "departments",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  });
  return result.docs[0] || null;
}

/**
 * Fetch all services, sorted by display order.
 */
export async function getServices(limit = 50) {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "services",
    sort: "order",
    limit,
    depth: 1,
  });
  return result.docs;
}

/**
 * Fetch approved testimonials (optionally only featured).
 */
export async function getTestimonials(featured = false, limit = 20) {
  const payload = await getPayloadClient();
  const where: Where = { isApproved: { equals: true } };
  if (featured) {
    where.isFeatured = { equals: true };
  }
  const result = await payload.find({
    collection: "testimonials",
    where,
    limit,
  });
  return result.docs;
}

/**
 * Fetch gallery images, optionally filtered by category.
 */
export async function getGalleryImages(category?: string, limit = 50) {
  const payload = await getPayloadClient();
  const where: Where = {};
  if (category && category !== "all") {
    where.category = { equals: category };
  }
  const result = await payload.find({
    collection: "gallery",
    where,
    sort: "order",
    limit,
    depth: 1,
  });
  return result.docs;
}

/**
 * Fetch published blog posts, sorted by publish date descending.
 */
export async function getBlogPosts(category?: string, limit = 20) {
  const payload = await getPayloadClient();
  const where: Where = { status: { equals: "published" } };
  if (category && category !== "all") {
    where.category = { equals: category };
  }
  const result = await payload.find({
    collection: "blog-posts",
    where,
    sort: "-publishedDate",
    limit,
    depth: 1,
  });
  return result.docs;
}

/**
 * Fetch a single blog post by slug.
 */
export async function getBlogPostBySlug(slug: string) {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "blog-posts",
    where: { slug: { equals: slug }, status: { equals: "published" } },
    limit: 1,
    depth: 2,
  });
  return result.docs[0] || null;
}

/**
 * Fetch featured departments for the homepage.
 */
export async function getFeaturedDepartments() {
  const payload = await getPayloadClient();
  const result = await payload.find({
    collection: "departments",
    where: { isFeatured: { equals: true } },
    sort: "order",
    limit: 6,
  });
  return result.docs;
}
