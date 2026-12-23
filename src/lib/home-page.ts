import { HOSPITAL, STATS, WHY_CHOOSE_US } from "@/lib/constants";
import { getHomePage } from "@/lib/payload";

export interface HomeStatItem {
  number: string;
  label: string;
  labelTa: string;
  icon: string;
}

export interface HomeWhyItem {
  icon: string;
  title: string;
  titleTa: string;
  description: string;
}

export interface HomeFacilityItem {
  icon: string;
  title: string;
  titleTa: string;
  subtitle: string;
  subtitleTa: string;
}

export interface HomeFaqItem {
  question: string;
  questionTa: string;
  answer: string;
  answerTa: string;
}

export interface PublicHomePage {
  heroBadge: string;
  heroBadgeTa: string;
  heroTitle: string;
  heroTitleTa: string;
  heroSubtitle: string;
  heroSubtitleTa: string;
  heroPrimaryCta: string;
  heroPrimaryCtaTa: string;
  heroSecondaryCta: string;
  heroSecondaryCtaTa: string;
  heroDeliveriesCount: string;
  heroDeliveriesLabel: string;
  heroDeliveriesLabelTa: string;
  heroNicuBadge: string;
  heroNicuBadgeTa: string;
  heroFoundedYear: string;
  heroBedCount: string;
  stats: HomeStatItem[];
  whyLabel: string;
  whyLabelTa: string;
  whyTitle: string;
  whyTitleTa: string;
  whySubtitle: string;
  whySubtitleTa: string;
  whyItems: HomeWhyItem[];
  departmentsLabel: string;
  departmentsLabelTa: string;
  departmentsTitle: string;
  departmentsTitleTa: string;
  departmentsSubtitle: string;
  departmentsSubtitleTa: string;
  doctorsLabel: string;
  doctorsLabelTa: string;
  doctorsTitle: string;
  doctorsTitleTa: string;
  doctorsSubtitle: string;
  doctorsSubtitleTa: string;
  testimonialsLabel: string;
  testimonialsLabelTa: string;
  testimonialsTitle: string;
  testimonialsTitleTa: string;
  blogLabel: string;
  blogLabelTa: string;
  blogTitle: string;
  blogTitleTa: string;
  blogSubtitle: string;
  blogSubtitleTa: string;
  locationLabel: string;
  locationLabelTa: string;
  locationTitle: string;
  locationTitleTa: string;
  locationSubtitle: string;
  locationSubtitleTa: string;
  ctaTitle: string;
  ctaTitleTa: string;
  ctaSubtitle: string;
  ctaSubtitleTa: string;
  ctaCallButton: string;
  ctaCallButtonTa: string;
  ctaWhatsappButton: string;
  ctaWhatsappButtonTa: string;
  facilitiesLabel: string;
  facilitiesLabelTa: string;
  facilitiesTitle: string;
  facilitiesTitleTa: string;
  facilities: HomeFacilityItem[];
  faqLabel: string;
  faqLabelTa: string;
  faqTitle: string;
  faqTitleTa: string;
  faqSubtitle: string;
  faqSubtitleTa: string;
  faqs: HomeFaqItem[];
}

const str = (val: unknown, fallback: string) =>
  val && String(val).trim() ? String(val) : fallback;

export async function getPublicHomePage(): Promise<PublicHomePage> {
  const defaults: PublicHomePage = {
    heroBadge: `${HOSPITAL.subtitle} · ${HOSPITAL.location}`,
    heroBadgeTa: `மகப்பேறு & குழந்தை நல மருத்துவம் · கடையநல்லூர்`,
    heroTitle: HOSPITAL.tagline,
    heroTitleTa: HOSPITAL.taglineTamil,
    heroSubtitle: `Trusted maternity & child healthcare with ${HOSPITAL.deliveries} successful deliveries. Expert care by qualified specialists in a warm, family-centered environment.`,
    heroSubtitleTa: `${HOSPITAL.deliveries} வெற்றிகரமான பிரசவங்களுடன் நம்பகமான மகப்பேறு & குழந்தை நல மருத்துவம். தகுதிவாய்ந்த நிபுணர்களால் அன்பான, குடும்ப மையப்படுத்தப்பட்ட சூழலில் சிறந்த பராமரிப்பு.`,
    heroPrimaryCta: "Book Appointment",
    heroPrimaryCtaTa: "முன்பதிவு செய்யுங்கள்",
    heroSecondaryCta: "Call Now",
    heroSecondaryCtaTa: "அழைக்கவும்",
    heroDeliveriesCount: HOSPITAL.deliveries,
    heroDeliveriesLabel: "Happy Deliveries",
    heroDeliveriesLabelTa: "வெற்றிகரமான பிரசவங்கள்",
    heroNicuBadge: "24/7 Maternity & NICU",
    heroNicuBadgeTa: "24/7 மகப்பேறு & NICU",
    heroFoundedYear: String(HOSPITAL.founded),
    heroBedCount: String(HOSPITAL.beds),
    stats: STATS.map((s) => ({ ...s })),
    whyLabel: "Why Choose Us",
    whyLabelTa: "எங்களை ஏன் தேர்வு செய்ய வேண்டும்",
    whyTitle: "The Gani Hospital Difference",
    whyTitleTa: "கனி மருத்துவமனை வித்தியாசம்",
    whySubtitle:
      "We combine medical expertise with compassionate, family-centered care to give every mother and child the safest experience.",
    whySubtitleTa:
      "ஒவ்வொரு தாய்க்கும் குழந்தைக்கும் சிறந்த அனுபவத்தை வழங்க, மருத்துவ நிபுணத்துவத்தையும் அக்கறையான பராமரிப்பையும் ஒருங்கிணைக்கிறோம்.",
    whyItems: WHY_CHOOSE_US.map((w) => ({ ...w })),
    departmentsLabel: "Our Departments",
    departmentsLabelTa: "எங்கள் துறைகள்",
    departmentsTitle: "Specialized Care for Every Need",
    departmentsTitleTa: "ஒவ்வொரு தேவைக்கும் சிறப்பு பராமரிப்பு",
    departmentsSubtitle:
      "From maternity to emergency care, our specialized departments are equipped with modern facilities and expert doctors.",
    departmentsSubtitleTa:
      "மகப்பேறு முதல் அவசர சிகிச்சை வரை, எங்கள் சிறப்புத் துறைகள் நவீன வசதிகள் மற்றும் நிபுணர் மருத்துவர்களுடன் தயாராக உள்ளன.",
    doctorsLabel: "Our doctors",
    doctorsLabelTa: "எங்கள் மருத்துவர்கள்",
    doctorsTitle: "Meet the team behind your care",
    doctorsTitleTa: "உங்கள் பராமரிப்பின் பின்னணியில் உள்ள குழு",
    doctorsSubtitle:
      "Qualified, compassionate specialists dedicated to safe maternity and child healthcare.",
    doctorsSubtitleTa:
      "பாதுகாப்பான மகப்பேறு மற்றும் குழந்தை நல சிகிச்சைக்கு அர்ப்பணிக்கப்பட்ட நிபுணர்கள்.",
    testimonialsLabel: "Patient Stories",
    testimonialsLabelTa: "நோயாளிகள் கருத்து",
    testimonialsTitle: "Trusted by Families Across Kadayanallur",
    testimonialsTitleTa: "கடையநல்லூர் குடும்பங்களின் நம்பிக்கை",
    blogLabel: "Health Tips",
    blogLabelTa: "ஆரோக்கிய குறிப்புகள்",
    blogTitle: "Latest Articles & Tips",
    blogTitleTa: "சமீபத்திய கட்டுரைகள் & ஆலோசனைகள்",
    blogSubtitle:
      "Expert health advice from our doctors to help you through your pregnancy and parenting journey.",
    blogSubtitleTa:
      "கர்ப்பம் மற்றும் குழந்தை வளர்ப்பு குறித்த எங்கள் மருத்துவர்களின் ஆலோசனைகள்.",
    locationLabel: "Location",
    locationLabelTa: "இருப்பிடம்",
    locationTitle: "Visit Gani Hospital",
    locationTitleTa: "கனி மருத்துவமனையை அணுக",
    locationSubtitle: `Conveniently located in ${HOSPITAL.location}, serving families across ${HOSPITAL.district} District.`,
    locationSubtitleTa: `கடையநல்லூரில் அமைந்துள்ள எங்கள் மருத்துவமனை ${HOSPITAL.district} மாவட்ட குடும்பங்களுக்கு சேவை செய்கிறது.`,
    ctaTitle: "Need Emergency Care?",
    ctaTitleTa: "அவசர சிகிச்சை தேவையா?",
    ctaSubtitle:
      "Our emergency team is available 24/7, 365 days. Don't hesitate — your health can't wait.",
    ctaSubtitleTa:
      "எங்கள் அவசர சிகிச்சைக் குழு 24/7, 365 நாட்களும் தயாராக உள்ளது. உடனே தொடர்பு கொள்ளுங்கள்.",
    ctaCallButton: "Call Emergency",
    ctaCallButtonTa: "அவசர அழைப்பு",
    ctaWhatsappButton: "WhatsApp Us",
    ctaWhatsappButtonTa: "வாட்ஸ்அப் செய்யவும்",
    facilitiesLabel: "Hospital Facilities",
    facilitiesLabelTa: "மருத்துவமனை வசதிகள்",
    facilitiesTitle: "Everything Under One Roof",
    facilitiesTitleTa: "ஒரே கூரையின் கீழ் அனைத்து வசதிகளும்",
    facilities: [
      {
        icon: "Baby",
        title: "Modern NICU",
        titleTa: "நவீன NICU பிரிவு",
        subtitle: "24/7 newborn intensive care",
        subtitleTa: "24/7 பச்சிளம் குழந்தை பராமரிப்பு",
      },
      {
        icon: "ScanLine",
        title: "Ultrasound & Scanning",
        titleTa: "அல்ட்ராசவுண்ட் & ஸ்கேனிங்",
        subtitle: "Specialist radiology support",
        subtitleTa: "நிபுணர் கதிரியக்கவியல் சேவை",
      },
      {
        icon: "Ambulance",
        title: "24/7 Emergency & Labor",
        titleTa: "24/7 அவசர & பிரசவ பிரிவு",
        subtitle: "Round-the-clock doctors & nurses",
        subtitleTa: "இரவு பகல் மருத்துவ சேவை",
      },
      {
        icon: "FlaskConical",
        title: "Lab & Pharmacy",
        titleTa: "ஆய்வகம் & மருந்தகம்",
        subtitle: "On-site blood tests & medicines",
        subtitleTa: "உடனடி பரிசோதனை & மருந்துகள்",
      },
      {
        icon: "BedDouble",
        title: "AC Private & General Rooms",
        titleTa: "AC தனி & பொது அறைகள்",
        subtitle: "30-bed clean maternity wards",
        subtitleTa: "30 படுக்கைகள் கொண்ட சுத்தமான வார்டுகள்",
      },
      {
        icon: "Receipt",
        title: "Transparent Billing",
        titleTa: "தெளிவான கட்டண விவரம்",
        subtitle: "Direct UPI / Card / Cash + itemized bills",
        subtitleTa: "UPI / கார்டு / ரொக்கம் & முழு ரசீது",
      },
    ],
    faqLabel: "Patient FAQs",
    faqLabelTa: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
    faqTitle: "Frequently Asked Questions",
    faqTitleTa: "நோயாளிகளின் பொதுவான கேள்விகள்",
    faqSubtitle:
      "Quick answers about emergency admissions, scan timings, NICU, maternity rooms, and billing.",
    faqSubtitleTa:
      "அவசர சிகிச்சை, ஸ்கேன் நேரம், NICU, பிரசவ அறைகள் மற்றும் கட்டண விவரங்கள் பற்றிய கேள்விகளுக்கான பதில்கள்.",
    faqs: [
      {
        question: "Is 24/7 emergency and maternity delivery care available?",
        questionTa: "24/7 அவசர சிகிச்சை மற்றும் பிரசவ சேவை உள்ளதா?",
        answer:
          "Yes. Our emergency desk, labor ward, and nursing team are available 24 hours a day, 365 days a year for normal deliveries, C-sections, and urgent medical care.",
        answerTa:
          "ஆம். சுகப் பிரசவம், சிசேரியன் மற்றும் அவசர சிகிச்சைக்காக எங்கள் அவசரப் பிரிவு மற்றும் பிரசவ வார்டு 24/7, 365 நாட்களும் செயல்படுகிறது.",
      },
      {
        question: "When are ultrasound and scanning services available?",
        questionTa: "அல்ட்ராசவுண்ட் மற்றும் ஸ்கேனிங் எப்போது கிடைக்கும்?",
        answer:
          "Specialist radiologist Dr. Jayanthi Sai Krishna is available every Tuesday and Saturday, and Dr. Shamim is available by scheduled appointment. Call 9787381234 to confirm your scan slot.",
        answerTa:
          "கதிரியக்க நிபுணர் டாக்டர் ஜெயந்தி சாய் கிருஷ்ணா செவ்வாய் மற்றும் சனிக்கிழமைகளிலும், டாக்டர் ஷமிம் முன்பதிவின் அடிப்படையிலும் உள்ளனர். நேரத்தை உறுதி செய்ய 9787381234-க்கு அழைக்கவும்.",
      },
      {
        question: "Do you have a NICU facility for newborns?",
        questionTa: "பச்சிளம் குழந்தைகளுக்கான NICU வசதி உள்ளதா?",
        answer:
          "Yes, Gani Hospital has a modern Neonatal Intensive Care Unit (NICU) equipped to care for premature babies and newborns needing extra monitoring.",
        answerTa:
          "ஆம், குறைமாத மற்றும் சிறப்பு கவனிப்பு தேவைப்படும் பச்சிளம் குழந்தைகளுக்கான நவீன NICU வசதி எங்கள் மருத்துவமனையில் உள்ளது.",
      },
      {
        question: "What room options are available for delivery and recovery?",
        questionTa: "பிரசவத்திற்கு என்ன வகையான அறை வசதிகள் உள்ளன?",
        answer:
          "We offer both General Ward beds and comfortable AC Private Rooms as part of our 30-bed facility, so families can choose what suits their needs and budget.",
        answerTa:
          "எங்கள் 30 படுக்கை மருத்துவமனையில் பொது வார்டு மற்றும் வசதியான AC தனி அறைகள் ஆகிய இரண்டும் குடும்பங்களின் தேவைக்கேற்ப உள்ளன.",
      },
      {
        question: "Do you accept cashless health insurance or CMCHIS?",
        questionTa: "காப்பீடு (Insurance) அல்லது CMCHIS வசதி உள்ளதா?",
        answer:
          "Currently, treatment is billed directly with transparent estimates via Cash, UPI, or Card. Our reception provides itemized bills and discharge summaries if you wish to claim reimbursement through your personal insurance.",
        answerTa:
          "தற்போது நேரடி கட்டண முறையில் (Cash / UPI / Card) வெளிப்படையான கட்டணத்துடன் சிகிச்சை அளிக்கப்படுகிறது. தனிப்பட்ட காப்பீட்டு ரீஇம்பர்ஸ்மென்ட்டிற்கு தேவையான முழு பில் மற்றும் டிஸ்சார்ஜ் சம்மரி வழங்கப்படும்.",
      },
      {
        question: "What are your OPD consultation and visiting hours?",
        questionTa: "OPD நேரம் மற்றும் பார்வையாளர் நேரம் என்ன?",
        answer:
          "Regular OPD runs from 9:00 AM to 9:00 PM. Dr. Baseera Banu consults Mon–Sat (10:30 AM – 2:30 PM & 6:00 PM – 9:00 PM) and Dr. A. Usman consults Mon–Sat (6:00 PM – 9:00 PM). Visiting specialists visit on scheduled days.",
        answerTa:
          "OPD நேரம் காலை 9:00 முதல் இரவு 9:00 வரை. டாக்டர் பசீரா பானு திங்கள்–சனி (10:30 AM – 2:30 PM & 6:00 PM – 9:00 PM) மற்றும் டாக்டர் உஸ்மான் திங்கள்–சனி (6:00 PM – 9:00 PM) ஆலோசனை வழங்குகிறார்கள்.",
      },
    ],
  };

  try {
    const raw = (await getHomePage()) as unknown as Record<string, unknown> | null;
    if (!raw) return defaults;

    const rawStats = Array.isArray(raw.stats) ? raw.stats : [];
    const stats: HomeStatItem[] =
      rawStats.length > 0
        ? rawStats.map((item: Record<string, unknown>) => ({
            number: str(item.number, "500+"),
            label: str(item.label, ""),
            labelTa: str(item.labelTa, str(item.label, "")),
            icon: str(item.icon, "Building2"),
          }))
        : defaults.stats;

    const rawWhy = Array.isArray(raw.whyItems) ? raw.whyItems : [];
    const whyItems: HomeWhyItem[] =
      rawWhy.length > 0
        ? rawWhy.map((item: Record<string, unknown>) => ({
            icon: str(item.icon, "Building2"),
            title: str(item.title, ""),
            titleTa: str(item.titleTa, str(item.title, "")),
            description: str(item.description, ""),
          }))
        : defaults.whyItems;

    const rawFacilities = Array.isArray(raw.facilities) ? raw.facilities : [];
    const facilities: HomeFacilityItem[] =
      rawFacilities.length > 0
        ? rawFacilities.map((item: Record<string, unknown>) => ({
            icon: str(item.icon, "Building2"),
            title: str(item.title, ""),
            titleTa: str(item.titleTa, str(item.title, "")),
            subtitle: str(item.subtitle, ""),
            subtitleTa: str(item.subtitleTa, str(item.subtitle, "")),
          }))
        : defaults.facilities;

    const rawFaqs = Array.isArray(raw.faqs) ? raw.faqs : [];
    const faqs: HomeFaqItem[] =
      rawFaqs.length > 0
        ? rawFaqs.map((item: Record<string, unknown>) => ({
            question: str(item.question, ""),
            questionTa: str(item.questionTa, str(item.question, "")),
            answer: str(item.answer, ""),
            answerTa: str(item.answerTa, str(item.answer, "")),
          }))
        : defaults.faqs;

    return {
      heroBadge: str(raw.heroBadge, defaults.heroBadge),
      heroBadgeTa: str(raw.heroBadgeTa, defaults.heroBadgeTa),
      heroTitle: str(raw.heroTitle, defaults.heroTitle),
      heroTitleTa: str(raw.heroTitleTa, defaults.heroTitleTa),
      heroSubtitle: str(raw.heroSubtitle, defaults.heroSubtitle),
      heroSubtitleTa: str(raw.heroSubtitleTa, defaults.heroSubtitleTa),
      heroPrimaryCta: str(raw.heroPrimaryCta, defaults.heroPrimaryCta),
      heroPrimaryCtaTa: str(raw.heroPrimaryCtaTa, defaults.heroPrimaryCtaTa),
      heroSecondaryCta: str(raw.heroSecondaryCta, defaults.heroSecondaryCta),
      heroSecondaryCtaTa: str(raw.heroSecondaryCtaTa, defaults.heroSecondaryCtaTa),
      heroDeliveriesCount: str(raw.heroDeliveriesCount, defaults.heroDeliveriesCount),
      heroDeliveriesLabel: str(raw.heroDeliveriesLabel, defaults.heroDeliveriesLabel),
      heroDeliveriesLabelTa: str(raw.heroDeliveriesLabelTa, defaults.heroDeliveriesLabelTa),
      heroNicuBadge: str(raw.heroNicuBadge, defaults.heroNicuBadge),
      heroNicuBadgeTa: str(raw.heroNicuBadgeTa, defaults.heroNicuBadgeTa),
      heroFoundedYear: str(raw.heroFoundedYear, defaults.heroFoundedYear),
      heroBedCount: str(raw.heroBedCount, defaults.heroBedCount),
      stats,
      whyLabel: str(raw.whyLabel, defaults.whyLabel),
      whyLabelTa: str(raw.whyLabelTa, defaults.whyLabelTa),
      whyTitle: str(raw.whyTitle, defaults.whyTitle),
      whyTitleTa: str(raw.whyTitleTa, defaults.whyTitleTa),
      whySubtitle: str(raw.whySubtitle, defaults.whySubtitle),
      whySubtitleTa: str(raw.whySubtitleTa, defaults.whySubtitleTa),
      whyItems,
      departmentsLabel: str(raw.departmentsLabel, defaults.departmentsLabel),
      departmentsLabelTa: str(raw.departmentsLabelTa, defaults.departmentsLabelTa),
      departmentsTitle: str(raw.departmentsTitle, defaults.departmentsTitle),
      departmentsTitleTa: str(raw.departmentsTitleTa, defaults.departmentsTitleTa),
      departmentsSubtitle: str(raw.departmentsSubtitle, defaults.departmentsSubtitle),
      departmentsSubtitleTa: str(raw.departmentsSubtitleTa, defaults.departmentsSubtitleTa),
      doctorsLabel: str(raw.doctorsLabel, defaults.doctorsLabel),
      doctorsLabelTa: str(raw.doctorsLabelTa, defaults.doctorsLabelTa),
      doctorsTitle: str(raw.doctorsTitle, defaults.doctorsTitle),
      doctorsTitleTa: str(raw.doctorsTitleTa, defaults.doctorsTitleTa),
      doctorsSubtitle: str(raw.doctorsSubtitle, defaults.doctorsSubtitle),
      doctorsSubtitleTa: str(raw.doctorsSubtitleTa, defaults.doctorsSubtitleTa),
      testimonialsLabel: str(raw.testimonialsLabel, defaults.testimonialsLabel),
      testimonialsLabelTa: str(raw.testimonialsLabelTa, defaults.testimonialsLabelTa),
      testimonialsTitle: str(raw.testimonialsTitle, defaults.testimonialsTitle),
      testimonialsTitleTa: str(raw.testimonialsTitleTa, defaults.testimonialsTitleTa),
      blogLabel: str(raw.blogLabel, defaults.blogLabel),
      blogLabelTa: str(raw.blogLabelTa, defaults.blogLabelTa),
      blogTitle: str(raw.blogTitle, defaults.blogTitle),
      blogTitleTa: str(raw.blogTitleTa, defaults.blogTitleTa),
      blogSubtitle: str(raw.blogSubtitle, defaults.blogSubtitle),
      blogSubtitleTa: str(raw.blogSubtitleTa, defaults.blogSubtitleTa),
      locationLabel: str(raw.locationLabel, defaults.locationLabel),
      locationLabelTa: str(raw.locationLabelTa, defaults.locationLabelTa),
      locationTitle: str(raw.locationTitle, defaults.locationTitle),
      locationTitleTa: str(raw.locationTitleTa, defaults.locationTitleTa),
      locationSubtitle: str(raw.locationSubtitle, defaults.locationSubtitle),
      locationSubtitleTa: str(raw.locationSubtitleTa, defaults.locationSubtitleTa),
      ctaTitle: str(raw.ctaTitle, defaults.ctaTitle),
      ctaTitleTa: str(raw.ctaTitleTa, defaults.ctaTitleTa),
      ctaSubtitle: str(raw.ctaSubtitle, defaults.ctaSubtitle),
      ctaSubtitleTa: str(raw.ctaSubtitleTa, defaults.ctaSubtitleTa),
      ctaCallButton: str(raw.ctaCallButton, defaults.ctaCallButton),
      ctaCallButtonTa: str(raw.ctaCallButtonTa, defaults.ctaCallButtonTa),
      ctaWhatsappButton: str(raw.ctaWhatsappButton, defaults.ctaWhatsappButton),
      ctaWhatsappButtonTa: str(raw.ctaWhatsappButtonTa, defaults.ctaWhatsappButtonTa),
      facilitiesLabel: str(raw.facilitiesLabel, defaults.facilitiesLabel),
      facilitiesLabelTa: str(raw.facilitiesLabelTa, defaults.facilitiesLabelTa),
      facilitiesTitle: str(raw.facilitiesTitle, defaults.facilitiesTitle),
      facilitiesTitleTa: str(raw.facilitiesTitleTa, defaults.facilitiesTitleTa),
      facilities,
      faqLabel: str(raw.faqLabel, defaults.faqLabel),
      faqLabelTa: str(raw.faqLabelTa, defaults.faqLabelTa),
      faqTitle: str(raw.faqTitle, defaults.faqTitle),
      faqTitleTa: str(raw.faqTitleTa, defaults.faqTitleTa),
      faqSubtitle: str(raw.faqSubtitle, defaults.faqSubtitle),
      faqSubtitleTa: str(raw.faqSubtitleTa, defaults.faqSubtitleTa),
      faqs,
    };
  } catch {
    return defaults;
  }
}
