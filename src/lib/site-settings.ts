import { formatWhatsAppNumber, HOSPITAL } from "@/lib/constants";
import { getSiteSettings } from "@/lib/payload";

export interface PublicSiteSettings {
  hospitalName: string;
  tagline: string;
  taglineTa: string;
  phone: string;
  emergencyPhone: string;
  whatsapp: string;
  email: string;
  address: string;
  opdHours: string;
  emergencyHours: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  logoUrl?: string | null;
  heroImageUrl?: string | null;
  aboutImageUrl?: string | null;
}

/**
 * Extract an embeddable Google Maps URL from various user inputs:
 * - Full <iframe src="..."> tag → extract the src
 * - A Google Maps embed URL (https://www.google.com/maps/embed?...) → use directly
 * - A regular Google Maps share link → convert to embed format
 * - A maps.app.goo.gl short link → wrap in embed
 */
function extractEmbedSrc(raw?: unknown): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  // 1. Extract src from iframe tag
  const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
  if (srcMatch && srcMatch[1]) return srcMatch[1];

  // 2. Already an embed URL
  if (trimmed.includes("/maps/embed")) return trimmed;

  // 3. Google Maps place URL → convert to embed
  //    e.g., https://www.google.com/maps/place/... or https://maps.google.com/...
  if (
    trimmed.startsWith("https://www.google.com/maps/") ||
    trimmed.startsWith("https://maps.google.com/") ||
    trimmed.startsWith("https://goo.gl/maps/") ||
    trimmed.startsWith("https://maps.app.goo.gl/")
  ) {
    return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3000!2d0!3d0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1&q=${encodeURIComponent(trimmed)}`;
  }

  // 4. Any other URL — try using it directly
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  return undefined;
}

/**
 * Fetch SiteSettings from Payload CMS with safe fallback to HOSPITAL constants.
 */
export async function getPublicSiteSettings(): Promise<PublicSiteSettings> {
  const defaults: PublicSiteSettings = {
    hospitalName: HOSPITAL.name,
    tagline: HOSPITAL.tagline,
    taglineTa: HOSPITAL.taglineTamil,
    phone: HOSPITAL.phone,
    emergencyPhone: HOSPITAL.emergencyPhone,
    whatsapp: "919787381234",
    email: HOSPITAL.email,
    address: HOSPITAL.address,
    opdHours: HOSPITAL.opdHours,
    emergencyHours: HOSPITAL.emergencyHours,
    googleMapsUrl: HOSPITAL.googleMapsUrl,
    googleMapsEmbedUrl: undefined,
    logoUrl: null,
    heroImageUrl: null,
    aboutImageUrl: null,
  };

  try {
    const raw = (await getSiteSettings()) as unknown as Record<string, unknown> | null;
    if (!raw) return defaults;

    const logo = raw.logo as Record<string, unknown> | undefined;
    const heroImage = raw.heroImage as Record<string, unknown> | undefined;
    const aboutImage = raw.aboutImage as Record<string, unknown> | undefined;
    const phone = raw.phone ? String(raw.phone) : defaults.phone;

    return {
      hospitalName: raw.hospitalName ? String(raw.hospitalName) : defaults.hospitalName,
      tagline: raw.tagline ? String(raw.tagline) : defaults.tagline,
      taglineTa: raw.taglineTa ? String(raw.taglineTa) : defaults.taglineTa,
      phone,
      emergencyPhone: raw.emergencyPhone ? String(raw.emergencyPhone) : defaults.emergencyPhone,
      whatsapp: formatWhatsAppNumber(
        raw.whatsappNumber ? String(raw.whatsappNumber) : null,
        raw.phone ? String(raw.phone) : defaults.whatsapp
      ),
      email: raw.email ? String(raw.email) : defaults.email,
      address: raw.address ? String(raw.address) : defaults.address,
      opdHours: raw.opdHours ? String(raw.opdHours) : defaults.opdHours,
      emergencyHours: raw.emergencyHours ? String(raw.emergencyHours) : defaults.emergencyHours,
      googleMapsUrl: raw.googleMapsUrl ? String(raw.googleMapsUrl) : defaults.googleMapsUrl,
      googleMapsEmbedUrl: extractEmbedSrc(raw.googleMapsEmbed),
      instagram: raw.instagram ? String(raw.instagram) : undefined,
      facebook: raw.facebook ? String(raw.facebook) : undefined,
      youtube: raw.youtube ? String(raw.youtube) : undefined,
      logoUrl: logo && logo.url ? String(logo.url) : null,
      heroImageUrl: heroImage && heroImage.url ? String(heroImage.url) : null,
      aboutImageUrl: aboutImage && aboutImage.url ? String(aboutImage.url) : null,
    };
  } catch {
    return defaults;
  }
}
