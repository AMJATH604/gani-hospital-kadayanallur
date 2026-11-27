import { CollectionConfig } from "payload";

export const Services: CollectionConfig = {
  slug: "services",
  labels: {
    singular: "Service",
    plural: "Services",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "department", "isFeatured"],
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
      label: "Service Name",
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
      admin: { description: "Lucide icon name" },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "Service Image",
    },
    {
      name: "shortDescription",
      type: "textarea",
      label: "Short Description",
    },
    {
      name: "fullDescription",
      type: "richText",
      label: "Full Description",
    },
    {
      name: "department",
      type: "relationship",
      relationTo: "departments",
      label: "Department",
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Featured on Homepage",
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
  ],
};
