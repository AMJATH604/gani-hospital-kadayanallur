import { HOSPITAL, INITIAL_DOCTORS } from "@/lib/constants";
import { getAboutPage, getDoctors } from "@/lib/payload";
import { getPublicSiteSettings } from "@/lib/site-settings";

export interface TimelineItem {
  year: string;
  title: string;
  description: string;
}

export interface ValueItem {
  icon: string;
  title: string;
  description: string;
}

export interface FounderItem {
  name: string;
  degrees: string;
  designation: string;
  slug: string;
  photoUrl: string;
}

export interface PublicAboutPage {
  heroTitle: string;
  heroSubtitle: string;
  storyImageUrl: string;
  storyLabel: string;
  storyTitle: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyQuote: string;
  homeHeading?: string;
  homeHeadingTa?: string;
  homeParagraph1?: string;
  homeParagraph1Ta?: string;
  homeParagraph2?: string;
  homeParagraph2Ta?: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  timelineHeading: string;
  timeline: TimelineItem[];
  valuesHeading: string;
  values: ValueItem[];
  foundersHeading: string;
  founders: FounderItem[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaButtonText: string;
}

const defaultTimeline: TimelineItem[] = [
  {
    year: "2022",
    title: "Hospital Established",
    description:
      "Gani Hospital opened its doors in Kadayanallur with a vision to provide quality maternity care.",
  },
  {
    year: "2023",
    title: "NICU Facility Added",
    description:
      "State-of-the-art Neonatal Intensive Care Unit added to serve critically ill newborns.",
  },
  {
    year: "2024",
    title: "250+ Deliveries",
    description:
      "Crossed the milestone of 250 successful deliveries, earning the trust of the community.",
  },
  {
    year: "2025",
    title: "Cardiology Department",
    description:
      "Expanded services with the addition of a dedicated Cardiology consultation wing.",
  },
  {
    year: "2026",
    title: "500+ Deliveries",
    description:
      "Proudly welcomed our 500th baby, cementing our position as the leading maternity hospital in the region.",
  },
];

const defaultValues: ValueItem[] = [
  {
    icon: "Heart",
    title: "Compassion",
    description:
      "We treat every patient with empathy, understanding, and genuine care.",
  },
  {
    icon: "Shield",
    title: "Safety",
    description:
      "Patient safety is our highest priority in every procedure and decision.",
  },
  {
    icon: "Award",
    title: "Excellence",
    description:
      "We strive for clinical excellence through continuous learning and modern practices.",
  },
  {
    icon: "Users",
    title: "Family-Centered",
    description:
      "We involve families in the care journey because a healthy family is a happy family.",
  },
  {
    icon: "BookOpen",
    title: "Continuous Learning",
    description:
      "Our team stays updated with the latest medical advancements and best practices.",
  },
];

const defaultFounders: FounderItem[] = INITIAL_DOCTORS.map((d) => ({
  name: d.name,
  degrees: d.degrees,
  designation: d.designation,
  slug: d.slug,
  photoUrl:
    d.slug === "dr-usman"
      ? "/images/doctor-male.jpg"
      : "/images/doctor-female.jpg",
}));

/**
 * Fetch AboutPage content from Payload CMS with safe fallback to defaults,
 * SiteSettings building photo, and Founder Doctors collection records.
 */
export async function getPublicAboutPage(): Promise<PublicAboutPage> {
  const defaults: PublicAboutPage = {
    heroTitle: "About Gani Hospital",
    heroSubtitle: `A trusted name in maternity & child healthcare since ${HOSPITAL.founded}`,
    storyImageUrl: "/images/gani-hospital-building.jpg",
    storyLabel: "Our Story",
    storyTitle: "Born from a Vision of Care",
    storyParagraph1:
      "In 2022, two passionate doctors — Dr. Baseera Banu (MBBS, MS OG) and Dr. Usman (MBBS) — came together with a shared dream: to build a hospital that treats every mother and child not just as patients, but as family.",
    storyParagraph2: `Located in the heart of ${HOSPITAL.location}, Gani Hospital was founded to bridge the gap in quality maternity and child healthcare in the ${HOSPITAL.district} district. What started as a small maternity home has grown into a ${HOSPITAL.beds}-bed multi-specialty facility with modern NICU, experienced specialists, and a track record of ${HOSPITAL.deliveries} successful deliveries.`,
    storyQuote: HOSPITAL.tagline,
    missionTitle: "Our Mission",
    missionText:
      "To provide compassionate, high-quality maternity and child healthcare accessible to every family in Kadayanallur and surrounding areas — combining medical excellence with the warmth of a caring family.",
    visionTitle: "Our Vision",
    visionText:
      "To be the most trusted maternity hospital in Tenkasi district, known for excellence in clinical care, modern facilities, and a family-first approach that makes every mother feel safe, supported, and celebrated.",
    timelineHeading: "Milestones That Define Us",
    timeline: defaultTimeline,
    valuesHeading: "What We Stand For",
    values: defaultValues,
    foundersHeading: "The Visionaries Behind Gani Hospital",
    founders: defaultFounders,
    ctaTitle: "Ready to Experience Our Care?",
    ctaSubtitle:
      "Book an appointment today and let us take care of you and your little one.",
    ctaButtonText: "Book Appointment",
  };

  const [aboutRes, settingsRes, doctorsRes] = await Promise.allSettled([
    getAboutPage(),
    getPublicSiteSettings(),
    getDoctors(20),
  ]);

  const raw =
    aboutRes.status === "fulfilled"
      ? (aboutRes.value as unknown as Record<string, unknown> | null)
      : null;

  const settingsAboutImage =
    settingsRes.status === "fulfilled" ? settingsRes.value.aboutImageUrl : null;

  const storyImageObj = raw?.storyImage as Record<string, unknown> | undefined;
  const storyImageUrl =
    storyImageObj && storyImageObj.url
      ? String(storyImageObj.url)
      : settingsAboutImage || defaults.storyImageUrl;

  const rawTimeline = Array.isArray(raw?.timeline)
    ? (raw.timeline as Array<Record<string, unknown>>)
    : [];
  const timeline =
    rawTimeline.length > 0
      ? rawTimeline.map((item) => ({
          year: String(item.year || ""),
          title: String(item.title || ""),
          description: String(item.description || ""),
        }))
      : defaults.timeline;

  const rawValues = Array.isArray(raw?.values)
    ? (raw.values as Array<Record<string, unknown>>)
    : [];
  const values =
    rawValues.length > 0
      ? rawValues.map((item) => ({
          icon: String(item.icon || "Heart"),
          title: String(item.title || ""),
          description: String(item.description || ""),
        }))
      : defaults.values;

  // Priority: custom Founders in AboutPage global -> owner/founder doctors in Doctors collection -> defaults
  const rawFounders = Array.isArray(raw?.founders)
    ? (raw.founders as Array<Record<string, unknown>>)
    : [];

  let founders: FounderItem[] = defaults.founders;
  if (rawFounders.length > 0) {
    founders = rawFounders.map((item) => {
      const photo = item.photo as Record<string, unknown> | undefined;
      const slug = item.slug ? String(item.slug) : "dr-baseera-banu";
      return {
        name: String(item.name || ""),
        degrees: String(item.degrees || ""),
        designation: String(item.designation || ""),
        slug,
        photoUrl:
          photo && photo.url
            ? String(photo.url)
            : slug === "dr-usman"
            ? "/images/doctor-male.jpg"
            : "/images/doctor-female.jpg",
      };
    });
  } else if (doctorsRes.status === "fulfilled" && doctorsRes.value.length > 0) {
    const cmsDoctors = doctorsRes.value.map(
      (doc) => doc as unknown as Record<string, unknown>
    );
    const ownerDoctors = cmsDoctors.filter((d) => Boolean(d.isOwner));
    const chosen = ownerDoctors.length > 0 ? ownerDoctors : cmsDoctors.slice(0, 2);
    founders = chosen.map((d) => {
      const slug = String(d.slug || "dr-baseera-banu");
      const photo = d.photo as Record<string, unknown> | undefined;
      return {
        name: String(d.name || ""),
        degrees: String(d.degrees || ""),
        designation: String(d.designation || "Co-Founder"),
        slug,
        photoUrl:
          photo && photo.url
            ? String(photo.url)
            : slug === "dr-usman"
            ? "/images/doctor-male.jpg"
            : "/images/doctor-female.jpg",
      };
    });
  }

  return {
    heroTitle: raw?.heroTitle ? String(raw.heroTitle) : defaults.heroTitle,
    heroSubtitle: raw?.heroSubtitle
      ? String(raw.heroSubtitle)
      : defaults.heroSubtitle,
    storyImageUrl,
    storyLabel: raw?.storyLabel ? String(raw.storyLabel) : defaults.storyLabel,
    storyTitle: raw?.storyTitle ? String(raw.storyTitle) : defaults.storyTitle,
    storyParagraph1: raw?.storyParagraph1
      ? String(raw.storyParagraph1)
      : defaults.storyParagraph1,
    storyParagraph2: raw?.storyParagraph2
      ? String(raw.storyParagraph2)
      : defaults.storyParagraph2,
    storyQuote: raw?.storyQuote ? String(raw.storyQuote) : defaults.storyQuote,
    homeHeading: raw?.homeHeading ? String(raw.homeHeading) : undefined,
    homeHeadingTa: raw?.homeHeadingTa ? String(raw.homeHeadingTa) : undefined,
    homeParagraph1: raw?.homeParagraph1 ? String(raw.homeParagraph1) : undefined,
    homeParagraph1Ta: raw?.homeParagraph1Ta
      ? String(raw.homeParagraph1Ta)
      : undefined,
    homeParagraph2: raw?.homeParagraph2 ? String(raw.homeParagraph2) : undefined,
    homeParagraph2Ta: raw?.homeParagraph2Ta
      ? String(raw.homeParagraph2Ta)
      : undefined,
    missionTitle: raw?.missionTitle
      ? String(raw.missionTitle)
      : defaults.missionTitle,
    missionText: raw?.missionText
      ? String(raw.missionText)
      : defaults.missionText,
    visionTitle: raw?.visionTitle
      ? String(raw.visionTitle)
      : defaults.visionTitle,
    visionText: raw?.visionText ? String(raw.visionText) : defaults.visionText,
    timelineHeading: raw?.timelineHeading
      ? String(raw.timelineHeading)
      : defaults.timelineHeading,
    timeline,
    valuesHeading: raw?.valuesHeading
      ? String(raw.valuesHeading)
      : defaults.valuesHeading,
    values,
    foundersHeading: raw?.foundersHeading
      ? String(raw.foundersHeading)
      : defaults.foundersHeading,
    founders,
    ctaTitle: raw?.ctaTitle ? String(raw.ctaTitle) : defaults.ctaTitle,
    ctaSubtitle: raw?.ctaSubtitle
      ? String(raw.ctaSubtitle)
      : defaults.ctaSubtitle,
    ctaButtonText: raw?.ctaButtonText
      ? String(raw.ctaButtonText)
      : defaults.ctaButtonText,
  };
}
