import { CollectionConfig } from "payload";

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  labels: {
    singular: "Testimonial",
    plural: "Testimonials",
  },
  admin: {
    useAsTitle: "patientName",
    defaultColumns: ["patientName", "rating", "isFeatured", "isApproved"],
    group: "Content",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "patientName",
      type: "text",
      required: true,
      label: "Patient Name",
    },
    {
      name: "photo",
      type: "upload",
      relationTo: "media",
      label: "Patient Photo",
    },
    {
      name: "rating",
      type: "number",
      required: true,
      min: 1,
      max: 5,
      defaultValue: 5,
      label: "Rating (1-5 Stars)",
    },
    {
      name: "content",
      type: "textarea",
      required: true,
      label: "Testimonial (English)",
    },
    {
      name: "contentTa",
      type: "textarea",
      label: "Testimonial (Tamil)",
    },
    {
      name: "relation",
      type: "text",
      label: "Relation",
      admin: { description: 'e.g., "Mother of Ayaan"' },
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Featured on Homepage",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    {
      name: "isApproved",
      type: "checkbox",
      label: "Approved",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
  ],
};
