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
    };
  } catch {
    return defaults;
  }
}
