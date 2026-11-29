import React from "react";
import type { Payload } from "payload";

interface DashboardBannerProps {
  payload?: Payload;
}

interface AppointmentSummary {
  id: string | number;
  patientName: string;
  phone: string;
  appointmentDate: string;
  timeSlot: string;
  status: string;
}

interface DoctorSummary {
  id: string | number;
  name: string;
  degrees: string;
  specialization: string;
}

const statusColors: Record<string, { bg: string; color: string }> = {
  pending: { bg: "#FEF3C7", color: "#B45309" },
  confirmed: { bg: "#DCFCE7", color: "#15803D" },
  completed: { bg: "#E0E7FF", color: "#1D4ED8" },
  cancelled: { bg: "#FEE2E2", color: "#B91C1C" },
};

export default async function DashboardBanner({ payload }: DashboardBannerProps) {
  let appointmentsCount = 0;
  let doctorsCount = 0;
  let departmentsCount = 0;
  let unreadMessagesCount = 0;
  let recentAppointments: AppointmentSummary[] = [];
  let activeDoctors: DoctorSummary[] = [];
  let galleryCount = 0;

  if (payload) {
    try {
      const [appts, docs, depts, msgs, recentAppts, docList, gallery] = await Promise.all([
        payload.count({ collection: "appointments" }),
        payload.count({ collection: "doctors" }),
        payload.count({ collection: "departments" }),
        payload.count({
          collection: "contact-messages",
          where: { isRead: { equals: false } },
        }),
        payload.find({
          collection: "appointments",
          sort: "-createdAt",
          limit: 5,
        }),
        payload.find({
          collection: "doctors",
          sort: "order",
          limit: 6,
        }),
        payload.count({ collection: "gallery" }),
      ]);

      appointmentsCount = appts.totalDocs;
      doctorsCount = docs.totalDocs;
      departmentsCount = depts.totalDocs;
      unreadMessagesCount = msgs.totalDocs;
      galleryCount = gallery.totalDocs;

      recentAppointments = recentAppts.docs.map((doc) => {
        const d = doc as unknown as Record<string, unknown>;
        return {
          id: String(d.id),
          patientName: String(d.patientName || "Patient"),
          phone: String(d.phone || ""),
          appointmentDate: d.appointmentDate
            ? new Date(String(d.appointmentDate)).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "—",
          timeSlot: String(d.timeSlot || "—"),
          status: String(d.status || "pending"),
        };
      });

      activeDoctors = docList.docs.map((doc) => {
        const d = doc as unknown as Record<string, unknown>;
        return {
          id: String(d.id),
          name: String(d.name || ""),
          degrees: String(d.degrees || ""),
          specialization: String(d.specialization || ""),
        };
      });
    } catch {
      // Safe fallback
    }
  }

  const stats = [
    {
      label: "Total Appointments",
      value: appointmentsCount,
      sub: "Patient bookings",
      href: "/admin/collections/appointments",
      accent: "#D42B2B",
      bg: "#FDE8E8",
      icon: "📅",
    },
    {
      label: "Medical Doctors",
      value: `${doctorsCount} / 5`,
      sub: doctorsCount < 5 ? `${5 - doctorsCount} remaining to add` : "Full roster active",
      href: "/admin/collections/doctors",
      accent: "#1B3C87",
      bg: "#E8EDF7",
      icon: "🩺",
    },
    {
      label: "Departments",
      value: departmentsCount,
      sub: "Clinical specialties",
      href: "/admin/collections/departments",
      accent: "#0D2756",
      bg: "#E8EDF7",
      icon: "🏥",
    },
    {
      label: "Unread Messages",
      value: unreadMessagesCount,
      sub: "Contact inquiries",
      href: "/admin/collections/contact-messages",
      accent: "#2E7D5B",
      bg: "#E6F4EE",
      icon: "✉️",
    },
  ];

  const quickLinks = [
    { label: "+ Add Doctor", href: "/admin/collections/doctors/create" },
    { label: "View Appointments", href: "/admin/collections/appointments" },
    { label: "Edit About Us Page", href: "/admin/globals/about-page" },
    { label: "Upload Gallery Photos", href: "/admin/collections/gallery/create" },
    { label: "Publish Blog Article", href: "/admin/collections/blog-posts/create" },
    { label: "Edit Contact & Hours", href: "/admin/globals/site-settings" },
  ];

  return (
    <div className="gani-dashboard-banner">
      {/* Hero Welcome Card */}
      <div className="gani-hero-card">
        <div className="gani-hero-left">
          <div className="gani-hero-badge">
            <span className="gani-hero-dot" />
            Gani Hospital · Kadayanallur · OPD 9 AM – 9 PM · Emergency 24/7
          </div>
          <h1 className="gani-hero-title">
            Gani Hospital Operations &amp; Content Hub
          </h1>
          <p className="gani-hero-subtitle">
            Manage patient appointments, doctor profiles, departments, gallery photos, health blog posts, and hospital contact details — every update syncs live to your public website.
          </p>
          <div className="gani-quick-links">
            {quickLinks.map((link) => (
              <a key={link.href} href={link.href} className="gani-quick-pill">
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <div className="gani-hero-actions">
          <a href="/" target="_blank" rel="noopener noreferrer" className="gani-live-btn">
            View Live Website ↗
          </a>
          <a href="/admin/globals/site-settings" className="gani-outline-btn">
            Site Settings
          </a>
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="gani-stats-grid">
        {stats.map((stat) => (
          <a key={stat.label} href={stat.href} className="gani-stat-card">
            <div className="gani-stat-top">
              <span className="gani-stat-icon" style={{ backgroundColor: stat.bg }}>
                {stat.icon}
              </span>
              <span
                className="gani-stat-pill"
                style={{ color: stat.accent, backgroundColor: stat.bg }}
              >
                Open →
              </span>
            </div>
            <div className="gani-stat-value" style={{ color: stat.accent }}>
              {stat.value}
            </div>
            <div>
              <div className="gani-stat-label">{stat.label}</div>
              <div className="gani-stat-sub">{stat.sub}</div>
            </div>
          </a>
        ))}
      </div>

      {/* 2-Column Operations Split */}
      <div className="gani-ops-grid">
        {/* Recent Appointments Panel */}
        <div className="gani-panel">
          <div className="gani-panel-header">
            <div>
              <h2 className="gani-panel-title">Recent Appointments</h2>
              <p className="gani-panel-sub">Latest patient booking requests from the website</p>
            </div>
            <a href="/admin/collections/appointments" className="gani-panel-link">
              View All →
            </a>
          </div>

          {recentAppointments.length === 0 ? (
            <div className="gani-empty-box">
              <div className="gani-empty-icon">📅</div>
              <div className="gani-empty-title">No appointments booked yet</div>
              <p className="gani-empty-text">
                When patients submit the booking form on the website, their requests appear here immediately.
              </p>
            </div>
          ) : (
            <div className="gani-table-wrap">
              <table className="gani-mini-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date &amp; Slot</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((appt) => {
                    const badge = statusColors[appt.status] || statusColors.pending;
                    return (
                      <tr key={appt.id}>
                        <td>
                          <a
                            href={`/admin/collections/appointments/${appt.id}`}
                            className="gani-row-link"
                          >
                            <strong>{appt.patientName}</strong>
                            <span>{appt.phone}</span>
                          </a>
                        </td>
                        <td>
                          <div className="gani-date-cell">
                            <span>{appt.appointmentDate}</span>
                            <small>{appt.timeSlot}</small>
                          </div>
                        </td>
                        <td>
                          <span
                            className="gani-status-badge"
                            style={{ backgroundColor: badge.bg, color: badge.color }}
                          >
                            {appt.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Medical Team & Setup Panel */}
        <div className="gani-panel">
          <div className="gani-panel-header">
            <div>
              <h2 className="gani-panel-title">Medical Team ({doctorsCount}/5)</h2>
              <p className="gani-panel-sub">Active doctors displayed on the website</p>
            </div>
            <a href="/admin/collections/doctors/create" className="gani-panel-link">
              + Add Doctor
            </a>
          </div>

          <div className="gani-doctor-list">
            {activeDoctors.map((doc) => (
              <a
                key={doc.id}
                href={`/admin/collections/doctors/${doc.id}`}
                className="gani-doctor-row"
              >
                <div className="gani-doctor-avatar">
                  {doc.name.replace("Dr. ", "").charAt(0)}
                </div>
                <div className="gani-doctor-meta">
                  <strong>{doc.name}</strong>
                  <span>
                    {doc.degrees} · {doc.specialization}
                  </span>
                </div>
                <span className="gani-edit-tag">Edit →</span>
              </a>
            ))}
          </div>

          <div className="gani-checklist">
            <div className="gani-checklist-title">Hospital Content Checklist</div>
            <a href="/admin/globals/home-page" className="gani-check-item">
              <span>🏠</span> Edit Landing Page Content, Stats &amp; Headings
            </a>
            <a href="/admin/globals/site-settings" className="gani-check-item">
              <span>📞</span> Update Phone, WhatsApp &amp; Google Maps
            </a>
            <a href="/admin/globals/about-page" className="gani-check-item">
              <span>🏥</span> Edit About Us Story, Mission &amp; Timeline
            </a>
            <a href="/admin/collections/doctors/create" className="gani-check-item">
              <span>👨‍⚕️</span> Add Cardiologist, Anesthesiologist &amp; 5th Doctor
            </a>
            <a href="/admin/collections/gallery/create" className="gani-check-item">
              <span>📸</span> Upload Hospital &amp; NICU Photos ({galleryCount} uploaded)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
