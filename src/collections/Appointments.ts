import { CollectionConfig } from "payload";

export const Appointments: CollectionConfig = {
  slug: "appointments",
  labels: {
    singular: "Appointment",
    plural: "Appointments",
  },
  admin: {
    useAsTitle: "patientName",
    defaultColumns: ["patientName", "doctor", "appointmentDate", "timeSlot", "status"],
    group: "Operations",
  },
  fields: [
    {
      name: "patientName",
      type: "text",
      required: true,
      label: "Patient Name",
    },
    {
      name: "phone",
      type: "text",
      required: true,
      label: "Phone Number",
    },
    {
      name: "email",
      type: "email",
      label: "Email",
    },
    {
      name: "age",
      type: "number",
      label: "Age",
    },
    {
      name: "gender",
      type: "select",
      label: "Gender",
      options: [
        { label: "Female", value: "female" },
        { label: "Male", value: "male" },
        { label: "Other", value: "other" },
      ],
    },
    {
      name: "doctor",
      type: "relationship",
      relationTo: "doctors",
      label: "Doctor",
    },
    {
      name: "department",
      type: "relationship",
      relationTo: "departments",
      label: "Department",
    },
    {
      name: "appointmentDate",
      type: "date",
      required: true,
      label: "Appointment Date",
      admin: {
        date: {
          pickerAppearance: "dayOnly",
          displayFormat: "dd/MM/yyyy",
        },
      },
    },
    {
      name: "timeSlot",
      type: "text",
      required: true,
      label: "Time Slot",
    },
    {
      name: "reason",
      type: "textarea",
      label: "Reason for Visit",
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "pending",
      label: "Status",
      options: [
        { label: "⏳ Pending", value: "pending" },
        { label: "✅ Confirmed", value: "confirmed" },
        { label: "✔️ Completed", value: "completed" },
        { label: "❌ Cancelled", value: "cancelled" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "notes",
      type: "textarea",
      label: "Internal Notes",
      admin: {
        description: "Notes visible only to staff",
      },
    },
  ],
};
