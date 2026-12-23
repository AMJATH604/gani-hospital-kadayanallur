"use server";

import { getPayloadClient } from "@/lib/payload";
import type { Payload, Where } from "payload";
import {
  sendAppointmentWhatsAppNotification,
  sendPatientBookingReceivedWhatsApp,
} from "@/lib/whatsapp-notify";

const MAX_BOOKINGS_PER_SLOT = 1;

async function findDoctorIdByName(
  payload: Payload,
  doctorName?: string
): Promise<number | undefined> {
  if (!doctorName || doctorName === "Any Available Doctor") return undefined;
  const doctorResult = await payload.find({
    collection: "doctors",
    where: { name: { equals: doctorName } },
    limit: 1,
  });
  return doctorResult.docs[0] ? (doctorResult.docs[0].id as number) : undefined;
}

/**
 * Return time slots already booked (pending/confirmed) for a given date (and optional doctor).
 */
export async function getBookedTimeSlots(
  date: string,
  doctor?: string
): Promise<string[]> {
  if (!date) return [];
  try {
    const payload = await getPayloadClient();
    const start = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(start.getTime())) return [];
    const end = new Date(start.getTime() + 86400000);

    const doctorId = await findDoctorIdByName(payload, doctor);
    const where: Where = {
      and: [
        { appointmentDate: { greater_than_equal: start.toISOString() } },
        { appointmentDate: { less_than: end.toISOString() } },
        { status: { not_equals: "cancelled" } },
        ...(doctorId ? [{ doctor: { equals: doctorId } }] : []),
      ],
    };

    const existing = await payload.find({
      collection: "appointments",
      where,
      limit: 100,
    });

    const counts: Record<string, number> = {};
    for (const doc of existing.docs) {
      const slot = String((doc as unknown as Record<string, unknown>).timeSlot || "");
      if (slot) counts[slot] = (counts[slot] || 0) + 1;
    }

    return Object.entries(counts)
      .filter(([, count]) => count >= MAX_BOOKINGS_PER_SLOT)
      .map(([slot]) => slot);
  } catch (error) {
    console.error("Failed to fetch booked slots:", error);
    return [];
  }
}

interface AppointmentData {
  patientName: string;
  phone: string;
  email?: string;
  age?: number;
  gender?: string;
  department?: string;
  doctor?: string;
  appointmentDate: string;
  timeSlot: string;
  reason?: string;
}

interface ContactData {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}

export async function submitAppointment(data: AppointmentData) {
  try {
    const payload = await getPayloadClient();

    // Prevent double-booking the same slot
    const bookedSlots = await getBookedTimeSlots(data.appointmentDate, data.doctor);
    if (bookedSlots.includes(data.timeSlot)) {
      return {
        success: false,
        code: "SLOT_TAKEN" as const,
        message: "This time slot was just booked. Please select another available time.",
      };
    }

    const doctorId = await findDoctorIdByName(payload, data.doctor);

    // Look up department by name if provided
    let departmentId: number | undefined;
    if (data.department) {
      const deptResult = await payload.find({
        collection: "departments",
        where: { name: { equals: data.department } },
        limit: 1,
      });
      if (deptResult.docs[0]) {
        departmentId = deptResult.docs[0].id as number;
      }
    }

    await payload.create({
      collection: "appointments",
      data: {
        patientName: data.patientName,
        phone: data.phone,
        email: data.email || undefined,
        age: data.age || undefined,
        gender: data.gender?.toLowerCase() as "female" | "male" | "other" | undefined,
        doctor: doctorId,
        department: departmentId,
        appointmentDate: data.appointmentDate,
        timeSlot: data.timeSlot,
        reason: data.reason || undefined,
        status: "pending",
      },
    });

    // Automatic WhatsApp alerts via Meta WhatsApp Cloud API (hospital + patient, non-blocking)
    const waDetails = {
      patientName: data.patientName,
      phone: data.phone,
      department: data.department,
      doctor: data.doctor,
      appointmentDate: data.appointmentDate,
      timeSlot: data.timeSlot,
      reason: data.reason,
    };
    sendAppointmentWhatsAppNotification(waDetails).catch((waErr) =>
      console.error("Hospital WhatsApp notification error:", waErr)
    );
    sendPatientBookingReceivedWhatsApp(waDetails).catch((waErr) =>
      console.error("Patient WhatsApp notification error:", waErr)
    );

    // Optional Resend confirmation email if RESEND_API_KEY is configured
    if (process.env.RESEND_API_KEY && data.email) {
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Gani Hospital <appointments@ganihospital.in>",
          to: [data.email],
          subject: "Appointment Request Received — Gani Hospital",
          html: `<p>Dear ${data.patientName},</p><p>We have received your appointment request for <strong>${data.appointmentDate}</strong> (${data.timeSlot}). Our team will confirm shortly.</p><p>— Gani Hospital, Kadayanallur</p>`,
        }),
      }).catch((emailErr) => console.error("Resend email error:", emailErr));
    }

    return { success: true, message: "Appointment booked successfully!" };
  } catch (error) {
    console.error("Failed to submit appointment:", error);
    return { success: false, message: "Failed to book appointment. Please try again or call us directly." };
  }
}

export async function submitContactMessage(data: ContactData) {
  try {
    const payload = await getPayloadClient();

    await payload.create({
      collection: "contact-messages",
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email || undefined,
        subject: (data.subject as "general" | "appointment" | "feedback" | "complaint" | "other") || "general",
        message: data.message,
        isRead: false,
      },
    });

    return { success: true, message: "Message sent successfully! We'll get back to you soon." };
  } catch (error) {
    console.error("Failed to submit contact message:", error);
    return { success: false, message: "Failed to send message. Please try again or call us directly." };
  }
}

export interface TrackedAppointment {
  id: string;
  patientLabel: string;
  doctor: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
}

function maskPatientName(raw: string): string {
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Patient";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

/**
 * Privacy-safe appointment status lookup by patient phone number (last 10 digits).
 * Never exposes internal notes, email, age, or medical reasons.
 */
export async function trackAppointmentsByPhone(rawPhone: string): Promise<{
  success: boolean;
  appointments: TrackedAppointment[];
  message?: string;
}> {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 10) {
    return {
      success: false,
      appointments: [],
      message: "Please enter a valid 10-digit mobile number.",
    };
  }

  const last10 = digits.slice(-10);

  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "appointments",
      where: { phone: { contains: last10 } },
      sort: "-createdAt",
      limit: 5,
      depth: 1,
    });

    const appointments: TrackedAppointment[] = res.docs.map((doc) => {
      const d = doc as unknown as Record<string, unknown>;
      const doctorObj = d.doctor as Record<string, unknown> | undefined;
      const deptObj = d.department as Record<string, unknown> | undefined;

      return {
        id: String(d.id),
        patientLabel: maskPatientName(String(d.patientName || "Patient")),
        doctor:
          doctorObj && doctorObj.name
            ? String(doctorObj.name)
            : "Any Available Doctor",
        department:
          deptObj && deptObj.name ? String(deptObj.name) : "General Consultation",
        appointmentDate: d.appointmentDate
          ? new Date(String(d.appointmentDate)).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "—",
        timeSlot: String(d.timeSlot || "—"),
        status: (String(d.status || "pending") as TrackedAppointment["status"]),
      };
    });

    return { success: true, appointments };
  } catch (error) {
    console.error("Failed to track appointment:", error);
    return {
      success: false,
      appointments: [],
      message: "Unable to check status right now. Please call 9787381234.",
    };
  }
}
