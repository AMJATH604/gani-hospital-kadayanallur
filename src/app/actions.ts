"use server";

import { getPayloadClient } from "@/lib/payload";
import {
  sendAppointmentWhatsAppNotification,
  sendPatientBookingReceivedWhatsApp,
} from "@/lib/whatsapp-notify";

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

    // Look up doctor by name if provided (not "Any Available Doctor")
    let doctorId: number | undefined;
    if (data.doctor && data.doctor !== "Any Available Doctor") {
      const doctorResult = await payload.find({
        collection: "doctors",
        where: { name: { equals: data.doctor } },
        limit: 1,
      });
      if (doctorResult.docs[0]) {
        doctorId = doctorResult.docs[0].id as number;
      }
    }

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
