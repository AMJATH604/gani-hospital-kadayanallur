import { GlobalConfig } from "payload";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site Settings",
  admin: {
    group: "Settings",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "General",
          fields: [
            {
              name: "hospitalName",
              type: "text",
              defaultValue: "Gani Hospital",
              label: "Hospital Name",
            },
            {
              name: "tagline",
              type: "text",
              defaultValue: "Where Every Birth is a Blessing",
              label: "Tagline (English)",
            },
            {
              name: "taglineTa",
              type: "text",
              defaultValue: "ஒவ்வொரு பிறப்பும் ஒரு வரம்",
              label: "Tagline (Tamil)",
            },
            {
              name: "logo",
              type: "upload",
              relationTo: "media",
              label: "Logo",
            },
            {
              name: "logoWhite",
              type: "upload",
              relationTo: "media",
              label: "Logo (White/Light Version)",
            },
            {
              name: "favicon",
              type: "upload",
              relationTo: "media",
              label: "Favicon",
            },
            {
              name: "heroImage",
              type: "upload",
              relationTo: "media",
              label: "Homepage Hero Image (1st Section Photo)",
            },
            {
              name: "aboutImage",
              type: "upload",
              relationTo: "media",
              label: "About Section / Hospital Building Image (2nd Section Photo)",
            },
          ],
        },
        {
          label: "Contact",
          fields: [
            {
              name: "phone",
              type: "text",
              label: "Main Phone Number",
            },
            {
              name: "emergencyPhone",
              type: "text",
              label: "Emergency Phone Number",
            },
            {
              name: "whatsappNumber",
              type: "text",
              defaultValue: "919787381234",
              label: "WhatsApp Number",
              admin: { description: "Include country code, e.g., 919787381234" },
            },
            {
              name: "email",
              type: "email",
              label: "Email Address",
            },
            {
              name: "address",
              type: "textarea",
              label: "Full Address",
            },
            {
              name: "googleMapsUrl",
              type: "text",
              label: "Google Maps Link",
            },
            {
              name: "googleMapsEmbed",
              type: "textarea",
              label: "Google Maps Embed Code",
              admin: { description: "Paste the iframe embed code from Google Maps" },
            },
          ],
        },
        {
          label: "Hours",
          fields: [
            {
              name: "opdHours",
              type: "text",
              defaultValue: "9:00 AM - 9:00 PM",
              label: "OPD Hours",
            },
            {
              name: "emergencyHours",
              type: "text",
              defaultValue: "24/7/365",
              label: "Emergency Hours",
            },
          ],
        },
        {
          label: "Social Media",
          fields: [
            {
              name: "instagram",
              type: "text",
              label: "Instagram URL",
            },
            {
              name: "facebook",
              type: "text",
              label: "Facebook URL",
            },
            {
              name: "youtube",
              type: "text",
              label: "YouTube URL",
            },
            {
              name: "twitter",
              type: "text",
              label: "Twitter/X URL",
            },
          ],
        },
        {
          label: "SEO",
          fields: [
            {
              name: "metaTitle",
              type: "text",
              label: "Default Meta Title",
              defaultValue: "Gani Hospital | Maternity & Child Health Care | Kadayanallur",
            },
            {
              name: "metaDescription",
              type: "textarea",
              label: "Default Meta Description",
              defaultValue: "Gani Hospital — Where Every Birth is a Blessing. Trusted maternity and child healthcare in Kadayanallur.",
            },
            {
              name: "ogImage",
              type: "upload",
              relationTo: "media",
              label: "Default Social Share Image",
            },
          ],
        },
      ],
    },
  ],
};
