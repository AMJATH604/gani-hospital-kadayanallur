import { CollectionConfig } from "payload";

export const Doctors: CollectionConfig = {
  slug: "doctors",
  labels: {
    singular: "Doctor",
    plural: "Doctors",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "degrees", "specialization", "isActive"],
    group: "Hospital",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      label: "Full Name",
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      label: "URL Slug",
      admin: {
        position: "sidebar",
        description: "URL-friendly name (e.g., dr-baseera-banu)",
      },
    },
    {
      name: "photo",
      type: "upload",
      relationTo: "media",
      label: "Professional Photo",
    },
    {
      name: "degrees",
      type: "text",
      required: true,
      label: "Degrees / Qualifications",
      admin: {
        description: "e.g., MBBS, MS (OG)",
      },
    },
    {
      name: "specialization",
      type: "text",
      required: true,
      label: "Specialization",
    },
    {
      name: "designation",
      type: "text",
      label: "Designation",
      admin: {
        description: "e.g., Chief Consultant, Medical Director",
      },
    },
    {
      name: "department",
      type: "relationship",
      relationTo: "departments",
      label: "Department",
    },
    {
      name: "bio",
      type: "richText",
      label: "Biography",
    },
    {
      name: "experience",
      type: "number",
      label: "Years of Experience",
    },
    {
      name: "languages",
      type: "array",
      label: "Languages Spoken",
      fields: [
        {
          name: "language",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "education",
      type: "array",
      label: "Education",
      fields: [
        {
          name: "degree",
          type: "text",
          required: true,
          label: "Degree",
        },
        {
          name: "institution",
          type: "text",
          label: "Institution",
        },
        {
          name: "year",
          type: "number",
          label: "Year",
        },
      ],
    },
    {
      name: "schedule",
      type: "array",
      label: "Consultation Schedule",
      fields: [
        {
          name: "day",
          type: "select",
          required: true,
          options: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
        },
        {
          name: "startTime",
          type: "text",
          required: true,
          label: "Start Time",
          admin: { description: "e.g., 9:00 AM" },
        },
        {
          name: "endTime",
          type: "text",
          required: true,
          label: "End Time",
          admin: { description: "e.g., 5:00 PM" },
        },
      ],
    },
    {
      name: "consultationFee",
      type: "number",
      label: "Consultation Fee (₹)",
    },
    {
      name: "isOwner",
      type: "checkbox",
      label: "Hospital Owner / Founder",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    {
      name: "order",
      type: "number",
      label: "Display Order",
      defaultValue: 0,
      admin: { position: "sidebar" },
    },
    {
      name: "isActive",
      type: "checkbox",
      label: "Active",
      defaultValue: true,
      admin: { position: "sidebar" },
    },
  ],
};
