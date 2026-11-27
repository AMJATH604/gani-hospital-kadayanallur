import { CollectionConfig } from "payload";

export const ContactMessages: CollectionConfig = {
  slug: "contact-messages",
  labels: {
    singular: "Contact Message",
    plural: "Contact Messages",
  },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "subject", "phone", "createdAt"],
    group: "Operations",
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      label: "Full Name",
    },
    {
      name: "phone",
      type: "text",
      required: true,
      label: "Phone",
    },
    {
      name: "email",
      type: "email",
      label: "Email",
    },
    {
      name: "subject",
      type: "select",
      label: "Subject",
      options: [
        { label: "General Inquiry", value: "general" },
        { label: "Appointment", value: "appointment" },
        { label: "Feedback", value: "feedback" },
        { label: "Complaint", value: "complaint" },
        { label: "Other", value: "other" },
      ],
    },
    {
      name: "message",
      type: "textarea",
      required: true,
      label: "Message",
    },
    {
      name: "isRead",
      type: "checkbox",
      label: "Read",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
  ],
};
