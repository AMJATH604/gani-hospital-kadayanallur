import { CollectionConfig } from "payload";

export const Departments: CollectionConfig = {
  slug: "departments",
  labels: {
    singular: "Department",
    plural: "Departments",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "isFeatured", "order"],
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
      label: "Department Name",
    },
    {
      name: "nameTa",
      type: "text",
      label: "Name (Tamil)",
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      label: "URL Slug",
      admin: { position: "sidebar" },
    },
    {
      name: "icon",
      type: "text",
      label: "Icon Name",
      admin: {
        description: "Lucide icon name (e.g., Baby, Stethoscope, HeartPulse)",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "Department Image",
    },
    {
      name: "shortDescription",
      type: "textarea",
      label: "Short Description",
      admin: { description: "Brief description for cards (1-2 sentences)" },
    },
    {
      name: "fullDescription",
      type: "richText",
      label: "Full Description",
    },
    {
      name: "order",
      type: "number",
      label: "Display Order",
      defaultValue: 0,
      admin: { position: "sidebar" },
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Featured on Homepage",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
  ],
};
