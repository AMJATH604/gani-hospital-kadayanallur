import { HOSPITAL, DEPARTMENTS, INITIAL_DOCTORS } from "./constants";

/**
 * Generate Schema.org JSON-LD structured data for the hospital.
 */
export function getHospitalSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Hospital",
    name: HOSPITAL.name,
    alternateName: "Gani Hospital Kadayanallur",
    description: `${HOSPITAL.name} — ${HOSPITAL.tagline}. Trusted maternity and child healthcare in ${HOSPITAL.location}.`,
    url: "https://www.ganihospital.in",
    telephone: HOSPITAL.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: HOSPITAL.address,
      addressLocality: HOSPITAL.location,
      addressRegion: HOSPITAL.state,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "9.0742",
      longitude: "77.3387",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "21:00",
        description: "OPD Hours",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
        description: "Emergency Services - 24/7",
      },
    ],
    medicalSpecialty: [
      "Obstetrics",
      "Gynecology",
      "Pediatrics",
      "Neonatology",
      "Cardiology",
      "GeneralPractice",
    ],
    availableService: [
      { "@type": "MedicalProcedure", name: "Normal Delivery" },
      { "@type": "MedicalProcedure", name: "C-Section Delivery" },
      { "@type": "MedicalProcedure", name: "High-Risk Pregnancy Care" },
      { "@type": "MedicalProcedure", name: "Prenatal Care" },
      { "@type": "MedicalProcedure", name: "NICU" },
      { "@type": "MedicalProcedure", name: "Vaccination" },
      { "@type": "MedicalProcedure", name: "Ultrasound & Scanning" },
    ],
    numberOfBeds: HOSPITAL.beds,
    founder: INITIAL_DOCTORS.filter((d) => d.isOwner).map((d) => ({
      "@type": "Person",
      name: d.name,
      jobTitle: d.designation,
    })),
    foundingDate: String(HOSPITAL.founded),
    sameAs: [],
    priceRange: "₹₹",
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, UPI",
    isAcceptingNewPatients: true,
  };
}

/**
 * Generate Schema.org Physician data for a doctor.
 */
export function getDoctorSchema(doctor: {
  name: string;
  degrees: string;
  specialization: string;
  designation: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: doctor.name,
    description: `${doctor.name} (${doctor.degrees}) — ${doctor.specialization} at Gani Hospital, ${HOSPITAL.location}.`,
    url: `https://www.ganihospital.in/doctors/${doctor.slug}`,
    medicalSpecialty: doctor.specialization,
    jobTitle: doctor.designation,
    worksFor: {
      "@type": "Hospital",
      name: HOSPITAL.name,
      url: "https://www.ganihospital.in",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: HOSPITAL.location,
      addressRegion: HOSPITAL.state,
      addressCountry: "IN",
    },
  };
}

/**
 * Generate Schema.org BreadcrumbList data.
 */
export function getBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `https://www.ganihospital.in${item.url}`,
    })),
  };
}

/**
 * Generate Schema.org BlogPosting data.
 */
export function getBlogPostSchema(post: {
  title: string;
  slug: string;
  excerpt?: string;
  publishedDate?: string;
  category?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.title,
    url: `https://www.ganihospital.in/blog/${post.slug}`,
    datePublished: post.publishedDate,
    publisher: {
      "@type": "Organization",
      name: HOSPITAL.name,
      url: "https://www.ganihospital.in",
    },
    author: {
      "@type": "Organization",
      name: HOSPITAL.name,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.ganihospital.in/blog/${post.slug}`,
    },
  };
}

/**
 * Generate Schema.org MedicalWebPage for department pages.
 */
export function getDepartmentSchema(dept: { name: string; slug: string; description: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: `${dept.name} — ${HOSPITAL.name}`,
    description: dept.description,
    url: `https://www.ganihospital.in/departments/${dept.slug}`,
    mainEntity: {
      "@type": "MedicalSpecialty",
      name: dept.name,
    },
    isPartOf: {
      "@type": "WebSite",
      name: HOSPITAL.name,
      url: "https://www.ganihospital.in",
    },
  };
}
