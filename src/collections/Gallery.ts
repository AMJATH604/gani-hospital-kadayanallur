import { CollectionConfig } from "payload";

export const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: {
    singular: "Gallery Image",
    plural: "Gallery",
  },
  admin: {
    useAsTitle: "caption",
    defaultColumns: ["image", "caption", "category", "order"],
    group: "Content",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      required: true,
      label: "Image",
    },
    {
      name: "caption",
      type: "text",
      label: "Caption (English)",
    },
    {
      name: "captionTa",
      type: "text",
      label: "Caption (Tamil)",
    },
    {
      name: "category",
      type: "select",
      required: true,
      label: "Category",
      options: [
        { label: "🏥 Infrastructure", value: "infrastructure" },
        { label: "🎉 Events", value: "events" },
        { label: "👩‍⚕️ Staff", value: "staff" },
        { label: "🤰 Patients", value: "patients" },
        { label: "⚕️ Equipment", value: "equipment" },
      ],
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
