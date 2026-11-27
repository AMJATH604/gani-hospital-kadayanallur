import { GlobalConfig } from "payload";

export const Navigation: GlobalConfig = {
  slug: "navigation",
  label: "Navigation Menu",
  admin: {
    group: "Settings",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "mainMenu",
      type: "array",
      label: "Main Navigation",
      fields: [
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
          name: "url",
          type: "text",
          required: true,
          label: "URL",
          admin: { description: "e.g., /about, /departments" },
        },
        {
          name: "children",
          type: "array",
          label: "Dropdown Items",
          fields: [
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
              name: "url",
              type: "text",
              required: true,
              label: "URL",
            },
          ],
        },
      ],
    },
  ],
};
