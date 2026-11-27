import { getPayload } from "payload";
import config from "@payload-config";

/**
 * Idempotently seed the Gani Hospital CMS database with initial data:
 * - 6 Departments
 * - 2 Doctors (Dr. Baseera Banu, Dr. Usman)
 * - 12 Services
 * - 3 Testimonials
 * - 3 Blog Posts
 * - Site Settings
 */
export async function seedDatabase() {
  const payload = await getPayload({ config });

  const summary = {
    departments: { created: 0, existing: 0 },
    doctors: { created: 0, existing: 0 },
    services: { created: 0, existing: 0 },
    testimonials: { created: 0, existing: 0 },
    blogPosts: { created: 0, existing: 0 },
    siteSettingsUpdated: false,
  };

  // 1. DEPARTMENTS
  const departments = [
    { name: "Obstetrics & Gynecology", nameTa: "மகப்பேறு மருத்துவம்", slug: "obstetrics-gynecology", icon: "Baby", shortDescription: "Comprehensive pregnancy care from conception to delivery and beyond, led by experienced specialists.", order: 1, isFeatured: true },
    { name: "General Medicine", nameTa: "பொது மருத்துவம்", slug: "general-medicine", icon: "Stethoscope", shortDescription: "Primary healthcare and general medical consultations for all ages.", order: 2, isFeatured: true },
    { name: "Pediatrics & Neonatology", nameTa: "குழந்தை நல மருத்துவம்", slug: "pediatrics", icon: "HeartHandshake", shortDescription: "Specialized care for newborns, infants, and children with modern NICU facilities.", order: 3, isFeatured: true },
    { name: "Cardiology", nameTa: "இதய நல மருத்துவம்", slug: "cardiology", icon: "HeartPulse", shortDescription: "Expert cardiac consultations and heart health monitoring.", order: 4, isFeatured: true },
    { name: "Anesthesiology", nameTa: "மயக்க மருத்துவம்", slug: "anesthesiology", icon: "Syringe", shortDescription: "Safe and expert anesthesia services for all surgical procedures.", order: 5, isFeatured: true },
    { name: "24/7 Emergency Care", nameTa: "அவசர சிகிச்சை", slug: "emergency", icon: "Ambulance", shortDescription: "Round-the-clock emergency medical services with rapid response team.", order: 6, isFeatured: true },
  ];

  const deptMap: Record<string, number> = {};
  for (const dept of departments) {
    const existing = await payload.find({ collection: "departments", where: { slug: { equals: dept.slug } }, limit: 1 });
    if (existing.docs.length > 0) {
      deptMap[dept.slug] = existing.docs[0].id as number;
      summary.departments.existing++;
    } else {
      const created = await payload.create({ collection: "departments", data: dept });
      deptMap[dept.slug] = created.id as number;
      summary.departments.created++;
    }
  }

  // 2. DOCTORS
  const defaultSchedule = [
    { day: "Monday" as const, startTime: "9:00 AM", endTime: "9:00 PM" },
    { day: "Tuesday" as const, startTime: "9:00 AM", endTime: "9:00 PM" },
    { day: "Wednesday" as const, startTime: "9:00 AM", endTime: "9:00 PM" },
    { day: "Thursday" as const, startTime: "9:00 AM", endTime: "9:00 PM" },
    { day: "Friday" as const, startTime: "9:00 AM", endTime: "9:00 PM" },
    { day: "Saturday" as const, startTime: "9:00 AM", endTime: "1:00 PM" },
  ];

  const doctors = [
    {
      name: "Dr. Baseera Banu",
      slug: "dr-baseera-banu",
      degrees: "MBBS, MS (OG)",
      specialization: "Obstetrics & Gynecology",
      designation: "Chief Consultant & Co-Founder",
      department: deptMap["obstetrics-gynecology"],
      isOwner: true,
      isActive: true,
      order: 1,
      languages: [{ language: "Tamil" }, { language: "English" }, { language: "Urdu" }],
      schedule: defaultSchedule,
    },
    {
      name: "Dr. Usman",
      slug: "dr-usman",
      degrees: "MBBS",
      specialization: "General Medicine",
      designation: "Medical Director & Co-Founder",
      department: deptMap["general-medicine"],
      isOwner: true,
      isActive: true,
      order: 2,
      languages: [{ language: "Tamil" }, { language: "English" }, { language: "Urdu" }],
      schedule: defaultSchedule,
    },
  ];

  for (const doc of doctors) {
    const existing = await payload.find({ collection: "doctors", where: { slug: { equals: doc.slug } }, limit: 1 });
    if (existing.docs.length > 0) {
      summary.doctors.existing++;
    } else {
      await payload.create({ collection: "doctors", data: doc });
      summary.doctors.created++;
    }
  }

  // 3. SERVICES
  const services = [
    { name: "Normal Delivery", nameTa: "சுகப் பிரசவம்", slug: "normal-delivery", icon: "Baby", shortDescription: "Natural childbirth with expert medical support and care.", department: deptMap["obstetrics-gynecology"], order: 1, isFeatured: true },
    { name: "C-Section Delivery", nameTa: "சிசேரியன் பிரசவம்", slug: "c-section", icon: "Scissors", shortDescription: "Safe cesarean deliveries performed by experienced surgeons.", department: deptMap["obstetrics-gynecology"], order: 2, isFeatured: true },
    { name: "High-Risk Pregnancy", nameTa: "உயர் ஆபத்து கர்ப்பம்", slug: "high-risk-pregnancy", icon: "ShieldAlert", shortDescription: "Specialized care for complicated pregnancies with close monitoring.", department: deptMap["obstetrics-gynecology"], order: 3, isFeatured: true },
    { name: "Prenatal Care", nameTa: "பிரசவத்திற்கு முந்தைய பராமரிப்பு", slug: "prenatal-care", icon: "HeartPulse", shortDescription: "Complete pregnancy monitoring including regular checkups and scans.", department: deptMap["obstetrics-gynecology"], order: 4, isFeatured: false },
    { name: "Postnatal Care", nameTa: "பிரசவத்திற்குப் பிந்தைய பராமரிப்பு", slug: "postnatal-care", icon: "Heart", shortDescription: "Post-delivery care for mother and baby including lactation support.", department: deptMap["obstetrics-gynecology"], order: 5, isFeatured: false },
    { name: "NICU", nameTa: "நவீன தீவிர சிகிச்சை பிரிவு", slug: "nicu", icon: "Monitor", shortDescription: "State-of-the-art Neonatal Intensive Care Unit for critically ill newborns.", department: deptMap["pediatrics"], order: 6, isFeatured: true },
    { name: "Child Health", nameTa: "குழந்தை நலம்", slug: "child-health", icon: "SmilePlus", shortDescription: "Comprehensive pediatric care from newborn to adolescence.", department: deptMap["pediatrics"], order: 7, isFeatured: false },
    { name: "Vaccination", nameTa: "தடுப்பூசி", slug: "vaccination", icon: "Syringe", shortDescription: "Complete immunization program for children as per IAP guidelines.", department: deptMap["pediatrics"], order: 8, isFeatured: false },
    { name: "Ultrasound & Scanning", nameTa: "ஸ்கேனிங்", slug: "ultrasound-scanning", icon: "ScanLine", shortDescription: "Advanced ultrasound imaging for pregnancy monitoring and diagnostics.", department: deptMap["obstetrics-gynecology"], order: 9, isFeatured: true },
    { name: "Fertility Consultation", nameTa: "மலட்டுத்தன்மை ஆலோசனை", slug: "fertility-consultation", icon: "Sparkles", shortDescription: "Expert consultation and guidance for couples planning pregnancy.", department: deptMap["obstetrics-gynecology"], order: 10, isFeatured: false },
    { name: "Laboratory Services", nameTa: "ஆய்வக சேவைகள்", slug: "laboratory-services", icon: "FlaskConical", shortDescription: "Full range of diagnostic laboratory tests and blood work.", department: deptMap["general-medicine"], order: 11, isFeatured: false },
    { name: "24/7 Emergency", nameTa: "24/7 அவசர சிகிச்சை", slug: "emergency-services", icon: "Ambulance", shortDescription: "Round-the-clock emergency medical services with rapid response.", department: deptMap["emergency"], order: 12, isFeatured: true },
  ];

  for (const svc of services) {
    const existing = await payload.find({ collection: "services", where: { slug: { equals: svc.slug } }, limit: 1 });
    if (existing.docs.length > 0) {
      summary.services.existing++;
    } else {
      await payload.create({ collection: "services", data: svc });
      summary.services.created++;
    }
  }

  // 4. TESTIMONIALS
  const testimonials = [
    { patientName: "Fatima S.", rating: 5, content: "Dr. Baseera Banu is the best gynecologist in Kadayanallur. My delivery experience was amazing. The staff treated me like family. Highly recommend Gani Hospital!", relation: "Mother of Ayaan", isFeatured: true, isApproved: true },
    { patientName: "Priya R.", rating: 5, content: "I was very nervous about my first pregnancy but the entire team at Gani Hospital made me feel so comfortable. The NICU facility is excellent. My baby received the best care.", relation: "Mother of Diya", isFeatured: true, isApproved: true },
    { patientName: "Meena K.", rating: 5, content: "Best maternity hospital in Tenkasi district. Clean rooms, caring nurses, and experienced doctors. Dr. Usman is very friendly and explained everything clearly.", relation: "Mother of Arjun", isFeatured: true, isApproved: true },
  ];

  for (const t of testimonials) {
    const existing = await payload.find({ collection: "testimonials", where: { patientName: { equals: t.patientName } }, limit: 1 });
    if (existing.docs.length > 0) {
      summary.testimonials.existing++;
    } else {
      await payload.create({ collection: "testimonials", data: t });
      summary.testimonials.created++;
    }
  }

  // 5. BLOG POSTS
  const blogPosts = [
    {
      title: "The Importance of Regular Prenatal Checkups",
      slug: "importance-of-prenatal-care",
      excerpt: "Regular prenatal visits are essential for monitoring your baby's development and ensuring a healthy pregnancy journey.",
      category: "pregnancy-tips" as const,
      status: "published" as const,
      publishedDate: "2026-11-20",
    },
    {
      title: "Essential Newborn Care Tips for First-Time Parents",
      slug: "newborn-care-tips",
      excerpt: "Welcoming your first baby? Here are expert tips on feeding, sleeping, and caring for your newborn.",
      category: "child-health" as const,
      status: "published" as const,
      publishedDate: "2026-11-15",
    },
    {
      title: "Nutrition Guide: What to Eat During Pregnancy",
      slug: "nutrition-during-pregnancy",
      excerpt: "A balanced diet is crucial during pregnancy. Learn about essential nutrients that support your baby's growth.",
      category: "nutrition" as const,
      status: "published" as const,
      publishedDate: "2026-11-10",
    },
  ];

  for (const post of blogPosts) {
    const existing = await payload.find({ collection: "blog-posts", where: { slug: { equals: post.slug } }, limit: 1 });
    if (existing.docs.length > 0) {
      summary.blogPosts.existing++;
    } else {
      await payload.create({
        collection: "blog-posts",
        data: {
          ...post,
          content: {
            root: {
              children: [
                {
                  children: [{ text: post.excerpt, type: "text" }],
                  type: "paragraph",
                  direction: "ltr",
                  format: "",
                  indent: 0,
                  version: 1,
                },
              ],
              direction: "ltr",
              format: "",
              indent: 0,
              type: "root",
              version: 1,
            },
          },
        },
      });
      summary.blogPosts.created++;
    }
  }

  // 6. SITE SETTINGS
  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      hospitalName: "Gani Hospital",
      tagline: "Where Every Birth is a Blessing",
      taglineTa: "ஒவ்வொரு பிறப்பும் ஒரு வரம்",
      opdHours: "9:00 AM - 9:00 PM",
      emergencyHours: "24/7/365",
      address: "Kadayanallur, Tenkasi District, Tamil Nadu",
      metaTitle: "Gani Hospital | Maternity & Child Health Care | Kadayanallur",
      metaDescription: "Gani Hospital — Where Every Birth is a Blessing. Trusted maternity and child healthcare in Kadayanallur.",
    },
  });
  summary.siteSettingsUpdated = true;

  // 7. ABOUT US PAGE
  await payload.updateGlobal({
    slug: "about-page",
    data: {
      heroTitle: "About Gani Hospital",
      heroSubtitle: "A trusted name in maternity & child healthcare since 2022",
      storyLabel: "Our Story",
      storyTitle: "Born from a Vision of Care",
      storyParagraph1:
        "In 2022, two passionate doctors — Dr. Baseera Banu (MBBS, MS OG) and Dr. Usman (MBBS) — came together with a shared dream: to build a hospital that treats every mother and child not just as patients, but as family.",
      storyParagraph2:
        "Located in the heart of Kadayanallur, Gani Hospital was founded to bridge the gap in quality maternity and child healthcare in the Tenkasi district. What started as a small maternity home has grown into a 30-bed multi-specialty facility with modern NICU, experienced specialists, and a track record of 500+ successful deliveries.",
      storyQuote: "Where Every Birth is a Blessing",
      missionTitle: "Our Mission",
      missionText:
        "To provide compassionate, high-quality maternity and child healthcare accessible to every family in Kadayanallur and surrounding areas — combining medical excellence with the warmth of a caring family.",
      visionTitle: "Our Vision",
      visionText:
        "To be the most trusted maternity hospital in Tenkasi district, known for excellence in clinical care, modern facilities, and a family-first approach that makes every mother feel safe, supported, and celebrated.",
      timelineHeading: "Milestones That Define Us",
      valuesHeading: "What We Stand For",
      foundersHeading: "The Visionaries Behind Gani Hospital",
      ctaTitle: "Ready to Experience Our Care?",
      ctaSubtitle:
        "Book an appointment today and let us take care of you and your little one.",
      ctaButtonText: "Book Appointment",
    },
  });

  return summary;
}
