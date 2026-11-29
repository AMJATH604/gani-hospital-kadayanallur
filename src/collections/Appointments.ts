import { CollectionConfig } from "payload";
import { sendPatientStatusUpdateWhatsApp } from "@/lib/whatsapp-notify";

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
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (operation !== "update") return doc;
        const newStatus = doc.status as string | undefined;
        const prevStatus = previousDoc?.status as string | undefined;

        if (
          newStatus === prevStatus ||
          (newStatus !== "confirmed" && newStatus !== "cancelled")
        ) {
          return doc;
        }

        let doctorName = "our specialist";
        if (doc.doctor && typeof doc.doctor === "object" && "name" in doc.doctor) {
          doctorName = String(doc.doctor.name);
        } else if (doc.doctor) {
          try {
            const doctorDoc = await req.payload.findByID({
              collection: "doctors",
              id: doc.doctor,
            });
            if (doctorDoc && "name" in doctorDoc) {
              doctorName = String(doctorDoc.name);
            }
          } catch {
            // Keep default label if doctor lookup fails
          }
        }

        const formattedDate = doc.appointmentDate
          ? new Date(String(doc.appointmentDate)).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "";

        sendPatientStatusUpdateWhatsApp({
          patientName: String(doc.patientName || "Patient"),
          phone: String(doc.phone || ""),
          doctor: doctorName,
          appointmentDate: formattedDate,
          timeSlot: String(doc.timeSlot || ""),
          status: newStatus,
        }).catch((err) => console.error("Status WhatsApp hook error:", err));

        return doc;
      },
    ],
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
