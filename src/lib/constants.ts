// Gani Hospital — Brand Constants

export const HOSPITAL = {
  name: "Gani Hospital",
  tagline: "Where Every Birth is a Blessing",
  taglineTamil: "ஒவ்வொரு பிறப்பும் ஒரு வரம்",
  subtitle: "Maternity & Child Health Care",
  founded: 2022,
  location: "Kadayanallur",
  district: "Tenkasi",
  state: "Tamil Nadu",
  beds: 30,
  deliveries: "500+",
  opdHours: "9:00 AM – 9:00 PM",
  emergencyHours: "24/7/365",
  phone: "+91-XXXXXXXXXX", // To be updated via admin
  emergencyPhone: "+91-XXXXXXXXXX", // To be updated via admin
  whatsapp: "+91XXXXXXXXXX", // To be updated via admin
  email: "info@ganihospital.in",
  address: "Kadayanallur, Tenkasi District, Tamil Nadu",
  googleMapsUrl: "#", // To be updated via admin
} as const;

/**
 * Normalize any phone/WhatsApp input into digits with India country code (91) for wa.me links.
 */
export function formatWhatsAppNumber(
  raw?: string | null,
  fallback?: string | null
): string {
  const clean = (val?: string | null) => {
    if (!val) return "";
    const digits = val.replace(/\D/g, "");
    if (digits.length < 10) return "";
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
    return digits;
  };

  return clean(raw) || clean(fallback) || "919787381234";
}

export const NAV_LINKS = [
  { label: "Home", href: "/", labelTa: "முகப்பு" },
  {
    label: "About Us",
    href: "/about",
    labelTa: "எங்களைப் பற்றி",
  },
  {
    label: "Departments",
    href: "/departments",
    labelTa: "துறைகள்",
    children: [
      { label: "Obstetrics & Gynecology", href: "/departments/obstetrics-gynecology", labelTa: "மகப்பேறு மருத்துவம்" },
      { label: "General Medicine", href: "/departments/general-medicine", labelTa: "பொது மருத்துவம்" },
      { label: "Pediatrics", href: "/departments/pediatrics", labelTa: "குழந்தை நல மருத்துவம்" },
      { label: "Cardiology", href: "/departments/cardiology", labelTa: "இதய நல மருத்துவம்" },
      { label: "Emergency Care", href: "/departments/emergency", labelTa: "அவசர சிகிச்சை" },
    ],
  },
  { label: "Our Doctors", href: "/doctors", labelTa: "மருத்துவர்கள்" },
  { label: "Services", href: "/services", labelTa: "சேவைகள்" },
  { label: "Gallery", href: "/gallery", labelTa: "புகைப்படங்கள்" },
  { label: "Blog", href: "/blog", labelTa: "வலைப்பதிவு" },
  { label: "Contact", href: "/contact", labelTa: "தொடர்பு" },
] as const;

export const STATS = [
  { number: "2022", label: "Established", labelTa: "நிறுவப்பட்டது", icon: "Building2" },
  { number: "500+", label: "Happy Deliveries", labelTa: "பிரசவங்கள்", icon: "Baby" },
  { number: "30", label: "Bed Capacity", labelTa: "படுக்கைகள்", icon: "BedDouble" },
  { number: "24/7", label: "Emergency Care", labelTa: "அவசர சிகிச்சை", icon: "Clock" },
] as const;

export const DEPARTMENTS = [
  {
    name: "Obstetrics & Gynecology",
    nameTa: "மகப்பேறு மருத்துவம்",
    slug: "obstetrics-gynecology",
    icon: "Baby",
    description: "Comprehensive pregnancy care from conception to delivery and beyond, led by experienced specialists.",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
  },
  {
    name: "General Medicine",
    nameTa: "பொது மருத்துவம்",
    slug: "general-medicine",
    icon: "Stethoscope",
    description: "Primary healthcare and general medical consultations for all ages.",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    name: "Pediatrics & Neonatology",
    nameTa: "குழந்தை நல மருத்துவம்",
    slug: "pediatrics",
    icon: "HeartHandshake",
    description: "Specialized care for newborns, infants, and children with modern NICU facilities.",
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  {
    name: "Cardiology",
    nameTa: "இதய நல மருத்துவம்",
    slug: "cardiology",
    icon: "HeartPulse",
    description: "Expert cardiac consultations and heart health monitoring.",
    color: "text-red-600",
    bgColor: "bg-red-50",
  },
  {
    name: "Anesthesiology",
    nameTa: "மயக்க மருத்துவம்",
    slug: "anesthesiology",
    icon: "Syringe",
    description: "Safe and expert anesthesia services for all surgical procedures.",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    name: "24/7 Emergency Care",
    nameTa: "அவசர சிகிச்சை",
    slug: "emergency",
    icon: "Ambulance",
    description: "Round-the-clock emergency medical services with rapid response team.",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
  },
] as const;

export const SERVICES = [
  { name: "Normal Delivery", icon: "Baby", nameTa: "சுகப் பிரசவம்" },
  { name: "C-Section Delivery", icon: "Scissors", nameTa: "சிசேரியன் பிரசவம்" },
  { name: "High-Risk Pregnancy", icon: "ShieldAlert", nameTa: "உயர் ஆபத்து கர்ப்பம்" },
  { name: "Prenatal Care", icon: "HeartPulse", nameTa: "பிரசவத்திற்கு முந்தைய பராமரிப்பு" },
  { name: "Postnatal Care", icon: "Heart", nameTa: "பிரசவத்திற்குப் பிந்தைய பராமரிப்பு" },
  { name: "NICU", icon: "Monitor", nameTa: "நவீன தீவிர சிகிச்சை பிரிவு" },
  { name: "Child Health", icon: "SmilePlus", nameTa: "குழந்தை நலம்" },
  { name: "Vaccination", icon: "Syringe", nameTa: "தடுப்பூசி" },
  { name: "Ultrasound & Scanning", icon: "ScanLine", nameTa: "ஸ்கேனிங்" },
  { name: "Fertility Consultation", icon: "Sparkles", nameTa: "மலட்டுத்தன்மை ஆலோசனை" },
  { name: "Laboratory Services", icon: "FlaskConical", nameTa: "ஆய்வக சேவைகள்" },
  { name: "24/7 Emergency", icon: "Ambulance", nameTa: "24/7 அவசர சிகிச்சை" },
] as const;

export const INITIAL_DOCTORS = [
  {
    name: "Dr. Baseera Banu",
    degrees: "MBBS, MS (OG)",
    specialization: "Obstetrics & Gynecology",
    designation: "Chief Consultant & Co-Founder",
    slug: "dr-baseera-banu",
    isOwner: true,
    department: "Obstetrics & Gynecology",
  },
  {
    name: "Dr. Usman",
    degrees: "MBBS",
    specialization: "General Medicine",
    designation: "Medical Director & Co-Founder",
    slug: "dr-usman",
    isOwner: true,
    department: "General Medicine",
  },
] as const;

export const WHY_CHOOSE_US = [
  {
    icon: "Building2",
    title: "State-of-the-Art Facility",
    titleTa: "நவீன வசதிகள்",
    description: "Modern infrastructure with advanced medical equipment for safe and comfortable care.",
  },
  {
    icon: "UserCheck",
    title: "Experienced Specialists",
    titleTa: "அனுபவமிக்க நிபுணர்கள்",
    description: "Our team of qualified doctors brings years of expertise in maternity and child healthcare.",
  },
  {
    icon: "Clock",
    title: "24/7 Emergency Care",
    titleTa: "24/7 அவசர சிகிச்சை",
    description: "Round-the-clock emergency services ensuring help is always available when you need it.",
  },
  {
    icon: "Baby",
    title: "500+ Successful Deliveries",
    titleTa: "500+ வெற்றிகரமான பிரசவங்கள்",
    description: "A proven track record of safe deliveries and healthy babies since 2022.",
  },
  {
    icon: "Heart",
    title: "Compassionate Care",
    titleTa: "அக்கறையான பராமரிப்பு",
    description: "We treat every patient like family, providing warm and personalized care.",
  },
  {
    icon: "Award",
    title: "Modern Equipment",
    titleTa: "நவீன உபகரணங்கள்",
    description: "Latest medical technology for diagnostics, monitoring, and treatment.",
  },
] as const;
