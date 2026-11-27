import { GlobalConfig } from "payload";

export const AboutPage: GlobalConfig = {
  slug: "about-page",
  label: "About Us Page",
  admin: {
    group: "Content",
    description:
      "Edit all content, timeline milestones, values, founders, and photos for the About Us page and homepage About preview.",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Banner & Story",
          fields: [
            {
              name: "heroTitle",
              type: "text",
              defaultValue: "About Gani Hospital",
              label: "Page Banner Title",
            },
            {
              name: "heroSubtitle",
              type: "text",
              defaultValue:
                "A trusted name in maternity & child healthcare since 2022",
              label: "Page Banner Subtitle",
            },
            {
              name: "storyImage",
              type: "upload",
              relationTo: "media",
              label: "Our Story Photo (Recommended: 4:3 landscape, 1200×900 px)",
              admin: {
                description:
                  "Shown on the /about page. If left empty, uses the Hospital Building photo from Site Settings.",
              },
            },
            {
              name: "storyLabel",
              type: "text",
              defaultValue: "Our Story",
              label: "Story Section Label",
            },
            {
              name: "storyTitle",
              type: "text",
              defaultValue: "Born from a Vision of Care",
              label: "Story Section Heading",
            },
            {
              name: "storyParagraph1",
              type: "textarea",
              defaultValue:
                "In 2022, two passionate doctors — Dr. Baseera Banu (MBBS, MS OG) and Dr. Usman (MBBS) — came together with a shared dream: to build a hospital that treats every mother and child not just as patients, but as family.",
              label: "Story Paragraph 1",
            },
            {
              name: "storyParagraph2",
              type: "textarea",
              defaultValue:
                "Located in the heart of Kadayanallur, Gani Hospital was founded to bridge the gap in quality maternity and child healthcare in the Tenkasi district. What started as a small maternity home has grown into a 30-bed multi-specialty facility with modern NICU, experienced specialists, and a track record of 500+ successful deliveries.",
              label: "Story Paragraph 2",
            },
            {
              name: "storyQuote",
              type: "text",
              defaultValue: "Where Every Birth is a Blessing",
              label: "Highlighted Founding Quote",
            },
          ],
        },
        {
          label: "Homepage Preview",
          fields: [
            {
              name: "homeHeading",
              type: "text",
              label: "Homepage About Heading (English)",
              admin: {
                description:
                  "Optional override for the About section heading on the homepage. Leave blank for default.",
              },
            },
            {
              name: "homeHeadingTa",
              type: "text",
              label: "Homepage About Heading (Tamil)",
            },
            {
              name: "homeParagraph1",
              type: "textarea",
              label: "Homepage About Paragraph 1 (English)",
              admin: {
                description:
                  "Optional override for the 1st paragraph in the homepage About Us section.",
              },
            },
            {
              name: "homeParagraph1Ta",
              type: "textarea",
              label: "Homepage About Paragraph 1 (Tamil)",
            },
            {
              name: "homeParagraph2",
              type: "textarea",
              label: "Homepage About Paragraph 2 (English)",
            },
            {
              name: "homeParagraph2Ta",
              type: "textarea",
              label: "Homepage About Paragraph 2 (Tamil)",
            },
          ],
        },
        {
          label: "Mission & Vision",
          fields: [
            {
              name: "missionTitle",
              type: "text",
              defaultValue: "Our Mission",
              label: "Mission Title",
            },
            {
              name: "missionText",
              type: "textarea",
              defaultValue:
                "To provide compassionate, high-quality maternity and child healthcare accessible to every family in Kadayanallur and surrounding areas — combining medical excellence with the warmth of a caring family.",
              label: "Mission Statement",
            },
            {
              name: "visionTitle",
              type: "text",
              defaultValue: "Our Vision",
              label: "Vision Title",
            },
            {
              name: "visionText",
              type: "textarea",
              defaultValue:
                "To be the most trusted maternity hospital in Tenkasi district, known for excellence in clinical care, modern facilities, and a family-first approach that makes every mother feel safe, supported, and celebrated.",
              label: "Vision Statement",
            },
          ],
        },
        {
          label: "Timeline",
          fields: [
            {
              name: "timelineHeading",
              type: "text",
              defaultValue: "Milestones That Define Us",
              label: "Timeline Section Heading",
            },
            {
              name: "timeline",
              type: "array",
              label: "Hospital Milestones",
              admin: {
                description:
                  "Add, edit, or reorder yearly milestones. Leave empty to show the default 2022–2026 timeline.",
              },
              fields: [
                {
                  name: "year",
                  type: "text",
                  required: true,
                  label: "Year (e.g., 2022)",
                },
                {
                  name: "title",
                  type: "text",
                  required: true,
                  label: "Milestone Title",
                },
                {
                  name: "description",
                  type: "textarea",
                  required: true,
                  label: "Description",
                },
              ],
            },
          ],
        },
        {
          label: "Values & Founders",
          fields: [
            {
              name: "valuesHeading",
              type: "text",
              defaultValue: "What We Stand For",
              label: "Values Section Heading",
            },
            {
              name: "values",
              type: "array",
              label: "Core Values",
              admin: {
                description:
                  "Add or customize hospital values. Leave empty to display the default 5 values.",
              },
              fields: [
                {
                  name: "icon",
                  type: "select",
                  defaultValue: "Heart",
                  label: "Icon",
                  options: [
                    { label: "Heart (Compassion)", value: "Heart" },
                    { label: "Shield (Safety)", value: "Shield" },
                    { label: "Award (Excellence)", value: "Award" },
                    { label: "Users (Family)", value: "Users" },
                    { label: "Book (Learning)", value: "BookOpen" },
                    { label: "Target (Focus)", value: "Target" },
                    { label: "Sparkles (Care)", value: "Sparkles" },
                  ],
                },
                {
                  name: "title",
                  type: "text",
                  required: true,
                  label: "Value Title",
                },
                {
                  name: "description",
                  type: "textarea",
                  required: true,
                  label: "Description",
                },
              ],
            },
            {
              name: "foundersHeading",
              type: "text",
              defaultValue: "The Visionaries Behind Gani Hospital",
              label: "Founders Section Heading",
            },
            {
              name: "founders",
              type: "array",
              label: "Founders (Optional Custom List)",
              admin: {
                description:
                  "Optional: leave empty to automatically display Founder doctors from Hospital → Doctors (including their uploaded photos).",
              },
              fields: [
                {
                  name: "name",
                  type: "text",
                  required: true,
                  label: "Founder Name",
                },
                {
                  name: "degrees",
                  type: "text",
                  required: true,
                  label: "Degrees (e.g., MBBS, MS OG)",
                },
                {
                  name: "designation",
                  type: "text",
                  required: true,
                  label: "Role / Designation",
                },
                {
                  name: "slug",
                  type: "text",
                  label: "Doctor Profile Slug (e.g., dr-baseera-banu)",
                },
                {
                  name: "photo",
                  type: "upload",
                  relationTo: "media",
                  label: "Founder Photo",
                },
              ],
            },
          ],
        },
        {
          label: "Bottom CTA",
          fields: [
            {
              name: "ctaTitle",
              type: "text",
              defaultValue: "Ready to Experience Our Care?",
              label: "CTA Heading",
            },
            {
              name: "ctaSubtitle",
              type: "text",
              defaultValue:
                "Book an appointment today and let us take care of you and your little one.",
              label: "CTA Subtitle",
            },
            {
              name: "ctaButtonText",
              type: "text",
              defaultValue: "Book Appointment",
              label: "Button Text",
            },
          ],
        },
      ],
    },
  ],
};
