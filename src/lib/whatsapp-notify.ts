import { formatWhatsAppNumber } from "@/lib/constants";
import { getPublicSiteSettings } from "@/lib/site-settings";

export interface AppointmentNotificationInput {
  patientName: string;
  phone: string;
  department?: string;
  doctor?: string;
  appointmentDate: string;
  timeSlot: string;
  reason?: string;
}

/**
 * Send an automatic WhatsApp alert to the hospital's WhatsApp number via Meta WhatsApp Cloud API
 * when a patient submits an appointment. Fails silently so booking never breaks if unconfigured.
 */
export async function sendAppointmentWhatsAppNotification(
  data: AppointmentNotificationInput
): Promise<void> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();

  if (!accessToken || !phoneNumberId) {
    return;
  }

  try {
    const settings = await getPublicSiteSettings();
    const recipient = formatWhatsAppNumber(
      process.env.WHATSAPP_NOTIFY_TO?.trim() || settings.whatsapp,
      "919787381234"
    );

    const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
    const templateLang = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || "en";

    const payload = templateName
      ? {
          messaging_product: "whatsapp",
          to: recipient,
          type: "template",
          template: {
            name: templateName,
            language: { code: templateLang },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: data.patientName },
                  { type: "text", text: data.phone },
                  { type: "text", text: data.department || "General" },
                  { type: "text", text: data.doctor || "Any Available Doctor" },
                  { type: "text", text: data.appointmentDate },
                  { type: "text", text: data.timeSlot },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: "whatsapp",
          to: recipient,
          type: "text",
          text: {
            body: [
              "New Appointment Request — Gani Hospital",
              `Patient: ${data.patientName}`,
              `Phone: ${data.phone}`,
              `Department: ${data.department || "General"}`,
              `Doctor: ${data.doctor || "Any Available Doctor"}`,
              `Date: ${data.appointmentDate}`,
              `Time: ${data.timeSlot}`,
              data.reason ? `Reason: ${data.reason}` : null,
            ]
              .filter(Boolean)
              .join("\n"),
          },
        };

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error("WhatsApp Cloud API error:", res.status, errText);
    }
  } catch (err) {
    console.error("Failed to send WhatsApp appointment alert:", err);
  }
}
