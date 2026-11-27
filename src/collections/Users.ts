import { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "User",
    plural: "Users",
  },
  auth: true,
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email", "role"],
    group: "Settings",
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      label: "Full Name",
    },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
        { label: "Receptionist", value: "receptionist" },
      ],
      label: "Role",
      admin: {
        description: "Admin: full access | Editor: manage content | Receptionist: manage appointments only",
      },
    },
    {
      name: "phone",
      type: "text",
      label: "Phone Number",
    },
  ],
};
