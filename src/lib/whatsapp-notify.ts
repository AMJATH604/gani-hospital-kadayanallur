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

export interface PatientStatusNotificationInput {
  patientName: string;
  phone: string;
  doctor?: string;
  appointmentDate: string;
  timeSlot: string;
  status: "confirmed" | "cancelled";
}

interface MetaSendOptions {
  to: string;
  templateName?: string;
  templateParams?: string[];
  fallbackText: string;
}

async function sendMetaWhatsAppMessage({
  to,
  templateName,
  templateParams = [],
  fallbackText,
}: MetaSendOptions): Promise<void> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!accessToken || !phoneNumberId || !to) {
    return;
  }

  const templateLang = process.env.WHATSAPP_TEMPLATE_LANG?.trim() || "en";
  const payload = templateName
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLang },
          components:
            templateParams.length > 0
              ? [
                  {
                    type: "body",
                    parameters: templateParams.map((text) => ({
                      type: "text",
                      text,
                    })),
                  },
                ]
              : undefined,
        },
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: fallbackText },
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
}

function normalizeRecipient(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return "";
  return formatWhatsAppNumber(digits, "");
}

/**
 * Send an automatic WhatsApp alert to the hospital's WhatsApp number when a patient books.
 */
export async function sendAppointmentWhatsAppNotification(
  data: AppointmentNotificationInput
): Promise<void> {
  try {
    const settings = await getPublicSiteSettings();
    const recipient = formatWhatsAppNumber(
      process.env.WHATSAPP_NOTIFY_TO?.trim() || settings.whatsapp,
      "919787381234"
    );

    const templateName = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
    const fallbackText = [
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
      .join("\n");

    await sendMetaWhatsAppMessage({
      to: recipient,
      templateName,
      templateParams: [
        data.patientName,
        data.phone,
        data.department || "General",
        data.doctor || "Any Available Doctor",
        data.appointmentDate,
        data.timeSlot,
      ],
      fallbackText,
    });
  } catch (err) {
    console.error("Failed to send hospital WhatsApp alert:", err);
  }
}

/**
 * Send an automatic WhatsApp acknowledgement to the patient upon booking submission.
 */
export async function sendPatientBookingReceivedWhatsApp(
  data: AppointmentNotificationInput
): Promise<void> {
  try {
    const recipient = normalizeRecipient(data.phone);
    if (!recipient) return;

    const templateName = process.env.WHATSAPP_PATIENT_RECEIVED_TEMPLATE?.trim();
    const doctorLabel = data.doctor || "our specialist";
    const fallbackText = `Hello ${data.patientName}, thank you for booking an appointment at Gani Hospital with ${doctorLabel} on ${data.appointmentDate} (${data.timeSlot}). Our reception team will confirm your slot shortly.`;

    await sendMetaWhatsAppMessage({
      to: recipient,
      templateName,
      templateParams: [
        data.patientName,
        doctorLabel,
        data.appointmentDate,
        data.timeSlot,
      ],
      fallbackText,
    });
  } catch (err) {
    console.error("Failed to send patient booking WhatsApp:", err);
  }
}

/**
 * Send a WhatsApp update to the patient when reception marks an appointment Confirmed or Cancelled.
 */
export async function sendPatientStatusUpdateWhatsApp(
  data: PatientStatusNotificationInput
): Promise<void> {
  try {
    const recipient = normalizeRecipient(data.phone);
    if (!recipient) return;

    const settings = await getPublicSiteSettings();
    const doctorLabel = data.doctor || "our specialist";
    const isConfirmed = data.status === "confirmed";

    const templateName = isConfirmed
      ? process.env.WHATSAPP_PATIENT_CONFIRMED_TEMPLATE?.trim()
      : process.env.WHATSAPP_PATIENT_CANCELLED_TEMPLATE?.trim();

    const fallbackText = isConfirmed
      ? `Hello ${data.patientName}, your appointment at Gani Hospital with ${doctorLabel} on ${data.appointmentDate} (${data.timeSlot}) is CONFIRMED. Please arrive 10 minutes early.`
      : `Hello ${data.patientName}, your appointment at Gani Hospital on ${data.appointmentDate} (${data.timeSlot}) has been cancelled. Please call ${settings.phone} to reschedule.`;

    await sendMetaWhatsAppMessage({
      to: recipient,
      templateName,
      templateParams: [
        data.patientName,
        doctorLabel,
        data.appointmentDate,
        data.timeSlot,
      ],
      fallbackText,
    });
  } catch (err) {
    console.error("Failed to send patient status WhatsApp:", err);
  }
}
