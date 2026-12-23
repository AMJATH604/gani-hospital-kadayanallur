import { GlobalConfig } from "payload";

export const HomePage: GlobalConfig = {
  slug: "home-page",
  label: "Home / Landing Page",
  admin: {
    group: "Content",
    description:
      "Edit all landing page text, hero copy, trust statistics, Why Choose Us cards, section headings, and the emergency CTA band.",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero Section",
          fields: [
            {
              name: "heroBadge",
              type: "text",
              defaultValue: "Maternity & Child Health Care · Kadayanallur",
              label: "Top Badge Text (English)",
            },
            {
              name: "heroBadgeTa",
              type: "text",
              defaultValue: "மகப்பேறு & குழந்தை நல மருத்துவம் · கடையநல்லூர்",
              label: "Top Badge Text (Tamil)",
            },
            {
              name: "heroTitle",
              type: "text",
              defaultValue: "Where Every Birth is a Blessing",
              label: "Hero Headline (English)",
            },
            {
              name: "heroTitleTa",
              type: "text",
              defaultValue: "ஒவ்வொரு பிறப்பும் ஒரு வரம்",
              label: "Hero Headline (Tamil)",
            },
            {
              name: "heroSubtitle",
              type: "textarea",
              defaultValue:
                "Trusted maternity & child healthcare with 500+ successful deliveries. Expert care by qualified specialists in a warm, family-centered environment.",
              label: "Hero Subtitle (English)",
            },
            {
              name: "heroSubtitleTa",
              type: "textarea",
              defaultValue:
                "500+ வெற்றிகரமான பிரசவங்களுடன் நம்பகமான மகப்பேறு & குழந்தை நல மருத்துவம். தகுதிவாய்ந்த நிபுணர்களால் அன்பான, குடும்ப மையப்படுத்தப்பட்ட சூழலில் சிறந்த பராமரிப்பு.",
              label: "Hero Subtitle (Tamil)",
            },
            {
              name: "heroPrimaryCta",
              type: "text",
              defaultValue: "Book Appointment",
              label: "Primary Button Label (English)",
            },
            {
              name: "heroPrimaryCtaTa",
              type: "text",
              defaultValue: "முன்பதிவு செய்யுங்கள்",
              label: "Primary Button Label (Tamil)",
            },
            {
              name: "heroSecondaryCta",
              type: "text",
              defaultValue: "Call Now",
              label: "Secondary Button Label (English)",
            },
            {
              name: "heroSecondaryCtaTa",
              type: "text",
              defaultValue: "அழைக்கவும்",
              label: "Secondary Button Label (Tamil)",
            },
            {
              name: "heroDeliveriesCount",
              type: "text",
              defaultValue: "500+",
              label: "Deliveries Milestone Number",
            },
            {
              name: "heroDeliveriesLabel",
              type: "text",
              defaultValue: "Happy Deliveries",
              label: "Deliveries Milestone Label (English)",
            },
            {
              name: "heroDeliveriesLabelTa",
              type: "text",
              defaultValue: "வெற்றிகரமான பிரசவங்கள்",
              label: "Deliveries Milestone Label (Tamil)",
            },
            {
              name: "heroNicuBadge",
              type: "text",
              defaultValue: "24/7 Maternity & NICU",
              label: "Top-Right Photo Badge (English)",
            },
            {
              name: "heroNicuBadgeTa",
              type: "text",
              defaultValue: "24/7 மகப்பேறு & NICU",
              label: "Top-Right Photo Badge (Tamil)",
            },
            {
              name: "heroFoundedYear",
              type: "text",
              defaultValue: "2022",
              label: "Founded Year (Hero Badge)",
            },
            {
              name: "heroBedCount",
              type: "text",
              defaultValue: "30",
              label: "Bed Count (Hero Badge)",
            },
          ],
        },
        {
          label: "Trust Stats Bar",
          fields: [
            {
              name: "stats",
              type: "array",
              label: "Trust Bar Statistics",
              maxRows: 6,
              fields: [
                {
                  name: "number",
                  type: "text",
                  required: true,
                  label: "Value (e.g., 500+, 30, 24/7)",
                },
                {
                  name: "label",
                  type: "text",
                  required: true,
                  label: "Label (English)",
                },
                {
                  name: "labelTa",
                  type: "text",
                  label: "Label (Tamil)",
                },
                {
                  name: "icon",
                  type: "select",
                  defaultValue: "Building2",
                  options: [
                    { label: "Building", value: "Building2" },
                    { label: "Baby", value: "Baby" },
                    { label: "Beds", value: "BedDouble" },
                    { label: "Clock", value: "Clock" },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Why Choose Us",
          fields: [
            {
              name: "whyLabel",
              type: "text",
              defaultValue: "Why Choose Us",
              label: "Section Eyebrow (English)",
            },
            {
              name: "whyLabelTa",
              type: "text",
              defaultValue: "எங்களை ஏன் தேர்வு செய்ய வேண்டும்",
              label: "Section Eyebrow (Tamil)",
            },
            {
              name: "whyTitle",
              type: "text",
              defaultValue: "The Gani Hospital Difference",
              label: "Section Title (English)",
            },
            {
              name: "whyTitleTa",
              type: "text",
              defaultValue: "கனி மருத்துவமனை வித்தியாசம்",
              label: "Section Title (Tamil)",
            },
            {
              name: "whySubtitle",
              type: "textarea",
              defaultValue:
                "We combine medical expertise with compassionate, family-centered care to give every mother and child the safest experience.",
              label: "Section Description (English)",
            },
            {
              name: "whySubtitleTa",
              type: "textarea",
              defaultValue:
                "ஒவ்வொரு தாய்க்கும் குழந்தைக்கும் சிறந்த அனுபவத்தை வழங்க, மருத்துவ நிபுணத்துவத்தையும் அக்கறையான பராமரிப்பையும் ஒருங்கிணைக்கிறோம்.",
              label: "Section Description (Tamil)",
            },
            {
              name: "whyItems",
              type: "array",
              label: "Feature Cards",
              maxRows: 8,
              fields: [
                {
                  name: "icon",
                  type: "select",
                  defaultValue: "Building2",
                  options: [
                    { label: "Building", value: "Building2" },
                    { label: "Specialist / User", value: "UserCheck" },
                    { label: "Clock / 24-7", value: "Clock" },
                    { label: "Baby", value: "Baby" },
                    { label: "Heart", value: "Heart" },
                    { label: "Award / Equipment", value: "Award" },
                  ],
                },
                {
                  name: "title",
                  type: "text",
                  required: true,
                  label: "Card Title (English)",
                },
                {
                  name: "titleTa",
                  type: "text",
                  label: "Card Title (Tamil)",
                },
                {
                  name: "description",
                  type: "textarea",
                  required: true,
                  label: "Card Description (English)",
                },
              ],
            },
          ],
        },
        {
          label: "Section Headings",
          fields: [
            {
              name: "departmentsLabel",
              type: "text",
              defaultValue: "Our Departments",
              label: "Departments Eyebrow (English)",
            },
            {
              name: "departmentsLabelTa",
              type: "text",
              defaultValue: "எங்கள் துறைகள்",
              label: "Departments Eyebrow (Tamil)",
            },
            {
              name: "departmentsTitle",
              type: "text",
              defaultValue: "Specialized Care for Every Need",
              label: "Departments Title (English)",
            },
            {
              name: "departmentsTitleTa",
              type: "text",
              defaultValue: "ஒவ்வொரு தேவைக்கும் சிறப்பு பராமரிப்பு",
              label: "Departments Title (Tamil)",
            },
            {
              name: "departmentsSubtitle",
              type: "textarea",
              defaultValue:
                "From maternity to emergency care, our specialized departments are equipped with modern facilities and expert doctors.",
              label: "Departments Subtitle (English)",
            },
            {
              name: "departmentsSubtitleTa",
              type: "textarea",
              defaultValue:
                "மகப்பேறு முதல் அவசர சிகிச்சை வரை, எங்கள் சிறப்புத் துறைகள் நவீன வசதிகள் மற்றும் நிபுணர் மருத்துவர்களுடன் தயாராக உள்ளன.",
              label: "Departments Subtitle (Tamil)",
            },
            {
              name: "doctorsLabel",
              type: "text",
              defaultValue: "Our doctors",
              label: "Doctors Eyebrow (English)",
            },
            {
              name: "doctorsLabelTa",
              type: "text",
              defaultValue: "எங்கள் மருத்துவர்கள்",
              label: "Doctors Eyebrow (Tamil)",
            },
            {
              name: "doctorsTitle",
              type: "text",
              defaultValue: "Meet the team behind your care",
              label: "Doctors Title (English)",
            },
            {
              name: "doctorsTitleTa",
              type: "text",
              defaultValue: "உங்கள் பராமரிப்பின் பின்னணியில் உள்ள குழு",
              label: "Doctors Title (Tamil)",
            },
            {
              name: "doctorsSubtitle",
              type: "textarea",
              defaultValue:
                "Qualified, compassionate specialists dedicated to safe maternity and child healthcare.",
              label: "Doctors Subtitle (English)",
            },
            {
              name: "doctorsSubtitleTa",
              type: "textarea",
              defaultValue:
                "பாதுகாப்பான மகப்பேறு மற்றும் குழந்தை நல சிகிச்சைக்கு அர்ப்பணிக்கப்பட்ட நிபுணர்கள்.",
              label: "Doctors Subtitle (Tamil)",
            },
            {
              name: "testimonialsLabel",
              type: "text",
              defaultValue: "Patient Stories",
              label: "Testimonials Eyebrow (English)",
            },
            {
              name: "testimonialsLabelTa",
              type: "text",
              defaultValue: "நோயாளிகள் கருத்து",
              label: "Testimonials Eyebrow (Tamil)",
            },
            {
              name: "testimonialsTitle",
              type: "text",
              defaultValue: "Trusted by Families Across Kadayanallur",
              label: "Testimonials Title (English)",
            },
            {
              name: "testimonialsTitleTa",
              type: "text",
              defaultValue: "கடையநல்லூர் குடும்பங்களின் நம்பிக்கை",
              label: "Testimonials Title (Tamil)",
            },
            {
              name: "blogLabel",
              type: "text",
              defaultValue: "Health Tips",
              label: "Blog Eyebrow (English)",
            },
            {
              name: "blogLabelTa",
              type: "text",
              defaultValue: "ஆரோக்கிய குறிப்புகள்",
              label: "Blog Eyebrow (Tamil)",
            },
            {
              name: "blogTitle",
              type: "text",
              defaultValue: "Latest Articles & Tips",
              label: "Blog Title (English)",
            },
            {
              name: "blogTitleTa",
              type: "text",
              defaultValue: "சமீபத்திய கட்டுரைகள் & ஆலோசனைகள்",
              label: "Blog Title (Tamil)",
            },
            {
              name: "blogSubtitle",
              type: "textarea",
              defaultValue:
                "Expert health advice from our doctors to help you through your pregnancy and parenting journey.",
              label: "Blog Subtitle (English)",
            },
            {
              name: "blogSubtitleTa",
              type: "textarea",
              defaultValue:
                "கர்ப்பம் மற்றும் குழந்தை வளர்ப்பு குறித்த எங்கள் மருத்துவர்களின் ஆலோசனைகள்.",
              label: "Blog Subtitle (Tamil)",
            },
            {
              name: "locationLabel",
              type: "text",
              defaultValue: "Location",
              label: "Location Eyebrow (English)",
            },
            {
              name: "locationLabelTa",
              type: "text",
              defaultValue: "இருப்பிடம்",
              label: "Location Eyebrow (Tamil)",
            },
            {
              name: "locationTitle",
              type: "text",
              defaultValue: "Visit Gani Hospital",
              label: "Location Title (English)",
            },
            {
              name: "locationTitleTa",
              type: "text",
              defaultValue: "கனி மருத்துவமனையை அணுக",
              label: "Location Title (Tamil)",
            },
            {
              name: "locationSubtitle",
              type: "textarea",
              defaultValue:
                "Conveniently located in Kadayanallur, serving families across Tenkasi District.",
              label: "Location Subtitle (English)",
            },
            {
              name: "locationSubtitleTa",
              type: "textarea",
              defaultValue:
                "கடையநல்லூரில் அமைந்துள்ள எங்கள் மருத்துவமனை தென்காசி மாவட்ட குடும்பங்களுக்கு சேவை செய்கிறது.",
              label: "Location Subtitle (Tamil)",
            },
          ],
        },
        {
          label: "Emergency CTA Band",
          fields: [
            {
              name: "ctaTitle",
              type: "text",
              defaultValue: "Need Emergency Care?",
              label: "CTA Title (English)",
            },
            {
              name: "ctaTitleTa",
              type: "text",
              defaultValue: "அவசர சிகிச்சை தேவையா?",
              label: "CTA Title (Tamil)",
            },
            {
              name: "ctaSubtitle",
              type: "textarea",
              defaultValue:
                "Our emergency team is available 24/7, 365 days. Don't hesitate — your health can't wait.",
              label: "CTA Subtitle (English)",
            },
            {
              name: "ctaSubtitleTa",
              type: "textarea",
              defaultValue:
                "எங்கள் அவசர சிகிச்சைக் குழு 24/7, 365 நாட்களும் தயாராக உள்ளது. உடனே தொடர்பு கொள்ளுங்கள்.",
              label: "CTA Subtitle (Tamil)",
            },
            {
              name: "ctaCallButton",
              type: "text",
              defaultValue: "Call Emergency",
              label: "Call Button Label (English)",
            },
            {
              name: "ctaCallButtonTa",
              type: "text",
              defaultValue: "அவசர அழைப்பு",
              label: "Call Button Label (Tamil)",
            },
            {
              name: "ctaWhatsappButton",
              type: "text",
              defaultValue: "WhatsApp Us",
              label: "WhatsApp Button Label (English)",
            },
            {
              name: "ctaWhatsappButtonTa",
              type: "text",
              defaultValue: "வாட்ஸ்அப் செய்யவும்",
              label: "WhatsApp Button Label (Tamil)",
            },
          ],
        },
        {
          label: "Facilities & FAQs",
          fields: [
            {
              name: "facilitiesLabel",
              type: "text",
              defaultValue: "Hospital Facilities",
              label: "Facilities Eyebrow (English)",
            },
            {
              name: "facilitiesLabelTa",
              type: "text",
              defaultValue: "மருத்துவமனை வசதிகள்",
              label: "Facilities Eyebrow (Tamil)",
            },
            {
              name: "facilitiesTitle",
              type: "text",
              defaultValue: "Everything Under One Roof",
              label: "Facilities Title (English)",
            },
            {
              name: "facilitiesTitleTa",
              type: "text",
              defaultValue: "ஒரே கூரையின் கீழ் அனைத்து வசதிகளும்",
              label: "Facilities Title (Tamil)",
            },
            {
              name: "facilities",
              type: "array",
              label: "Hospital Facility Badges",
              maxRows: 8,
              fields: [
                {
                  name: "icon",
                  type: "select",
                  defaultValue: "Building2",
                  options: [
                    { label: "Baby / NICU", value: "Baby" },
                    { label: "Scan / Ultrasound", value: "ScanLine" },
                    { label: "Ambulance / Emergency", value: "Ambulance" },
                    { label: "Lab / Pharmacy", value: "FlaskConical" },
                    { label: "Bed / Rooms", value: "BedDouble" },
                    { label: "Billing / Receipt", value: "Receipt" },
                    { label: "Building", value: "Building2" },
                  ],
                },
                {
                  name: "title",
                  type: "text",
                  required: true,
                  label: "Title (English)",
                },
                {
                  name: "titleTa",
                  type: "text",
                  label: "Title (Tamil)",
                },
                {
                  name: "subtitle",
                  type: "text",
                  label: "Short Note (English)",
                },
                {
                  name: "subtitleTa",
                  type: "text",
                  label: "Short Note (Tamil)",
                },
              ],
            },
            {
              name: "faqLabel",
              type: "text",
              defaultValue: "Patient FAQs",
              label: "FAQ Eyebrow (English)",
            },
            {
              name: "faqLabelTa",
              type: "text",
              defaultValue: "அடிக்கடி கேட்கப்படும் கேள்விகள்",
              label: "FAQ Eyebrow (Tamil)",
            },
            {
              name: "faqTitle",
              type: "text",
              defaultValue: "Frequently Asked Questions",
              label: "FAQ Title (English)",
            },
            {
              name: "faqTitleTa",
              type: "text",
              defaultValue: "நோயாளிகளின் பொதுவான கேள்விகள்",
              label: "FAQ Title (Tamil)",
            },
            {
              name: "faqSubtitle",
              type: "textarea",
              defaultValue:
                "Quick answers about emergency admissions, scan timings, NICU, maternity rooms, and billing.",
              label: "FAQ Subtitle (English)",
            },
            {
              name: "faqSubtitleTa",
              type: "textarea",
              defaultValue:
                "அவசர சிகிச்சை, ஸ்கேன் நேரம், NICU, பிரசவ அறைகள் மற்றும் கட்டண விவரங்கள் பற்றிய கேள்விகளுக்கான பதில்கள்.",
              label: "FAQ Subtitle (Tamil)",
            },
            {
              name: "faqs",
              type: "array",
              label: "FAQ Items",
              maxRows: 12,
              fields: [
                {
                  name: "question",
                  type: "text",
                  required: true,
                  label: "Question (English)",
                },
                {
                  name: "questionTa",
                  type: "text",
                  label: "Question (Tamil)",
                },
                {
                  name: "answer",
                  type: "textarea",
                  required: true,
                  label: "Answer (English)",
                },
                {
                  name: "answerTa",
                  type: "textarea",
                  label: "Answer (Tamil)",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
