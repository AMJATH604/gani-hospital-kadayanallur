"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays, Clock, ChevronRight, ChevronLeft, Check, User, Phone as PhoneIcon, Mail,
  Baby, Stethoscope, HeartHandshake, HeartPulse, Syringe, Ambulance, MessageCircle, ScanLine, Scissors,
} from "lucide-react";
import { DEPARTMENTS, INITIAL_DOCTORS, HOSPITAL, formatWhatsAppNumber } from "@/lib/constants";

const steps = [
  { id: 1, label: "Department" },
  { id: 2, label: "Doctor" },
  { id: 3, label: "Date & Time" },
  { id: 4, label: "Details" },
  { id: 5, label: "Confirm" },
];

const iconMap: Record<string, React.ReactNode> = {
  Baby: <Baby className="w-6 h-6" />,
  Stethoscope: <Stethoscope className="w-6 h-6" />,
  HeartHandshake: <HeartHandshake className="w-6 h-6" />,
  HeartPulse: <HeartPulse className="w-6 h-6" />,
  Syringe: <Syringe className="w-6 h-6" />,
  Ambulance: <Ambulance className="w-6 h-6" />,
  ScanLine: <ScanLine className="w-6 h-6" />,
  Scissors: <Scissors className="w-6 h-6" />,
};

const timeSlots = {
  Morning: ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "12:00 PM"],
  Afternoon: ["2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM"],
  Evening: ["5:00 PM", "5:30 PM", "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM"],
};

function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSlotPassedForDate(slot: string, selectedDate: string): boolean {
  if (!selectedDate || selectedDate !== getLocalDateString()) return false;
  const match = slot.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return false;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes() + 15;
  return hours * 60 + mins <= currentMins;
}

function BookAppointmentContent() {
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    department: "",
    doctor: "",
    date: "",
    time: "",
    name: "",
    phone: "",
    email: "",
    age: "",
    gender: "",
    reason: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const doctorParam = searchParams.get("doctor");
    const deptParam = searchParams.get("department");

    if (doctorParam) {
      const matched = INITIAL_DOCTORS.find(
        (d) => d.slug === doctorParam || d.name.toLowerCase() === doctorParam.toLowerCase()
      );
      if (matched) {
        setFormData((prev) => ({
          ...prev,
          department: matched.department,
          doctor: matched.name,
        }));
        setCurrentStep(3);
        return;
      }
    }

    if (deptParam) {
      const matchedDept = DEPARTMENTS.find(
        (d) => d.slug === deptParam || d.name.toLowerCase() === deptParam.toLowerCase()
      );
      if (matchedDept) {
        setFormData((prev) => ({ ...prev, department: matchedDept.name }));
        setCurrentStep(2);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    if (!formData.date) {
      setBookedSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    import("@/app/actions")
      .then(({ getBookedTimeSlots }) => getBookedTimeSlots(formData.date, formData.doctor))
      .then((slots) => {
        if (cancelled) return;
        setBookedSlots(slots);
        setFormData((prev) =>
          prev.time && (slots.includes(prev.time) || isSlotPassedForDate(prev.time, formData.date))
            ? { ...prev, time: "" }
            : prev
        );
      })
      .catch(() => {
        if (!cancelled) setBookedSlots([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [formData.date, formData.doctor]);

  const filteredDoctors = formData.department
    ? INITIAL_DOCTORS.filter(
      (doc) =>
        doc.department === formData.department ||
        doc.specialization.toLowerCase().includes(formData.department.toLowerCase())
    )
    : INITIAL_DOCTORS;

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, 5));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const { submitAppointment, getBookedTimeSlots } = await import("@/app/actions");
      const result = await submitAppointment({
        patientName: formData.name,
        phone: formData.phone,
        email: formData.email || undefined,
        age: formData.age ? parseInt(formData.age) : undefined,
        gender: formData.gender || undefined,
        department: formData.department || undefined,
        doctor: formData.doctor || undefined,
        appointmentDate: formData.date,
        timeSlot: formData.time,
        reason: formData.reason || undefined,
      });
      if (result.success) {
        setIsSubmitted(true);
      } else if ("code" in result && result.code === "SLOT_TAKEN") {
        setSubmitError(result.message);
        const latest = await getBookedTimeSlots(formData.date, formData.doctor);
        setBookedSlots(latest);
        setFormData((prev) => ({ ...prev, time: "" }));
        setCurrentStep(3);
      } else {
        setSubmitError(result.message || "Failed to book appointment. Please try again.");
      }
    } catch {
      setSubmitError("Failed to book appointment. Please try again or call us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <>
        <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-16">
          <div className="container-custom text-center">
            <h1 className="font-display text-3xl font-bold text-white">Book Appointment</h1>
          </div>
        </section>
        <section className="bg-warm-white section-padding">
          <div className="container-custom">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-lg mx-auto text-center bg-card rounded-2xl p-10 shadow-sm border border-border/50"
            >
              <div className="w-20 h-20 rounded-full bg-sage/20 mx-auto flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-sage" />
              </div>
              <h2 className="font-display text-2xl font-bold text-primary-dark mb-2">Appointment Booked!</h2>
              <p className="text-muted mb-6">
                Your appointment request has been submitted. Our team will confirm it shortly via phone or WhatsApp.
              </p>
              <div className="bg-primary-light/50 rounded-xl p-4 text-left text-sm space-y-2 mb-6">
                <p><strong>Department:</strong> {formData.department}</p>
                <p><strong>Doctor:</strong> {formData.doctor || "Any available"}</p>
                <p><strong>Date:</strong> {formData.date}</p>
                <p><strong>Time:</strong> {formData.time}</p>
                <p><strong>Patient:</strong> {formData.name}</p>
                <p><strong>Phone:</strong> {formData.phone}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={`https://wa.me/${formatWhatsAppNumber(HOSPITAL.whatsapp, "919787381234")}?text=${encodeURIComponent(
                    `Hi Gani Hospital, I just booked an appointment.\nPatient: ${formData.name}\nPhone: ${formData.phone}\nDepartment: ${formData.department}\nDoctor: ${formData.doctor || "Any available"}\nDate: ${formData.date}\nTime: ${formData.time}\nPlease confirm.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#25D366] text-white px-5 py-2.5 rounded-xl font-semibold text-sm"
                >
                  <MessageCircle className="w-4 h-4" /> Confirm via WhatsApp
                </a>
                <Link href="/" className="inline-flex items-center justify-center gap-2 border-2 border-primary text-primary px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary hover:text-white transition-colors">
                  Back to Home
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-dark via-primary to-primary/90 py-16 md:py-20">
        <div className="container-custom text-center">
          <p className="text-white/60 text-sm uppercase tracking-widest font-heading mb-3">
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            Book Appointment
          </p>
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3">
            Book an Appointment
          </h1>
          <p className="text-white/70 text-lg">Schedule your visit in just a few steps</p>
          <p className="mt-3 text-sm text-white/80">
            Already booked?{" "}
            <Link href="/track-appointment" className="underline font-semibold hover:text-white">
              Track your appointment status →
            </Link>
          </p>
        </div>
      </section>

      {/* Stepper + Form */}
      <section className="bg-warm-white section-padding">
        <div className="container-custom max-w-3xl">
          {/* Step Indicator */}
          <div className="flex items-center justify-between mb-10">
            {steps.map((step, i) => (
              <div key={step.id} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${currentStep > step.id
                      ? "bg-sage text-white"
                      : currentStep === step.id
                        ? "bg-primary text-white shadow-lg shadow-primary/30"
                        : "bg-card border-2 border-border text-muted"
                    }`}>
                    {currentStep > step.id ? <Check className="w-5 h-5" /> : step.id}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium hidden sm:block ${currentStep >= step.id ? "text-primary" : "text-muted"
                    }`}>
                    {step.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 ${currentStep > step.id ? "bg-sage" : "bg-border"
                    }`} />
                )}
              </div>
            ))}
          </div>

          {/* Form Steps */}
          <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border/50">
            <AnimatePresence mode="wait">
              {/* Step 1: Department */}
              {currentStep === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="font-heading font-bold text-xl text-foreground mb-1">Select Department</h3>
                  <p className="text-muted text-sm mb-6">Choose the department for your visit</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept.slug}
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            department: dept.name,
                            doctor: prev.department === dept.name ? prev.doctor : "",
                          }))
                        }
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${formData.department === dept.name
                            ? "border-primary bg-primary-light/30"
                            : "border-border hover:border-primary/30 bg-card"
                          }`}
                      >
                        <div className={`w-10 h-10 rounded-lg ${dept.bgColor} ${dept.color} flex items-center justify-center shrink-0`}>
                          {iconMap[dept.icon]}
                        </div>
                        <span className="font-medium text-sm text-foreground">{dept.name}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Doctor */}
              {currentStep === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="font-heading font-bold text-xl text-foreground mb-1">Select Doctor</h3>
                  <p className="text-muted text-sm mb-6">Choose a doctor or select &ldquo;Any available&rdquo;</p>
                  <div className="space-y-3">
                    <button
                      onClick={() => updateField("doctor", "Any Available Doctor")}
                      className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${formData.doctor === "Any Available Doctor"
                          ? "border-primary bg-primary-light/30" : "border-border hover:border-primary/30"
                        }`}
                    >
                      <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-foreground">Any Available Doctor</p>
                        <p className="text-xs text-muted">We&apos;ll assign the best available specialist</p>
                      </div>
                    </button>
                    {filteredDoctors.map((doc) => (
                      <button
                        key={doc.slug}
                        onClick={() => updateField("doctor", doc.name)}
                        className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${formData.doctor === doc.name
                            ? "border-primary bg-primary-light/30" : "border-border hover:border-primary/30"
                          }`}
                      >
                        <div className="w-10 h-10 rounded-full bg-primary-light flex items-center justify-center shrink-0">
                          <Stethoscope className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-foreground">{doc.name}</p>
                          <p className="text-xs text-muted">{doc.degrees} · {doc.specialization}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Date & Time */}
              {currentStep === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="font-heading font-bold text-xl text-foreground mb-1">Pick Date & Time</h3>
                  <p className="text-muted text-sm mb-4">Choose your preferred appointment date and time slot</p>
                  {formData.doctor && (
                    <div className="mb-5 inline-flex items-center gap-2 rounded-xl bg-primary-light/50 border border-primary/15 px-3.5 py-2 text-xs font-medium text-primary-dark">
                      <User className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>
                        Booking with <strong>{formData.doctor}</strong>
                        {formData.department ? ` · ${formData.department}` : ""}
                      </span>
                    </div>
                  )}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-foreground mb-2">
                      <CalendarDays className="w-4 h-4 inline mr-1" /> Select Date
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => updateField("date", e.target.value)}
                      min={getLocalDateString()}
                      max={getLocalDateString(new Date(Date.now() + 30 * 86400000))}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-foreground">
                        <Clock className="w-4 h-4 inline mr-1" /> Select Time Slot
                      </label>
                      {loadingSlots && (
                        <span className="text-xs text-muted">Checking availability...</span>
                      )}
                    </div>
                    {submitError && (
                      <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                        {submitError}
                      </div>
                    )}
                    {(() => {
                      const visiblePeriods = Object.entries(timeSlots)
                        .map(([period, slots]) => [
                          period,
                          slots.filter((slot) => !isSlotPassedForDate(slot, formData.date)),
                        ] as const)
                        .filter(([, slots]) => slots.length > 0);

                      if (visiblePeriods.length === 0) {
                        return (
                          <p className="text-xs sm:text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                            All time slots for today have passed. Please select tomorrow or a future date.
                          </p>
                        );
                      }

                      return visiblePeriods.map(([period, slots]) => (
                        <div key={period} className="mb-4">
                          <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">{period}</p>
                          <div className="flex flex-wrap gap-2">
                            {slots.map((slot) => {
                              const isBooked = bookedSlots.includes(slot);
                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={isBooked}
                                  onClick={() => updateField("time", slot)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
                                    isBooked
                                      ? "bg-muted/15 border border-border/60 text-muted/70 cursor-not-allowed line-through"
                                      : formData.time === slot
                                      ? "bg-primary text-white"
                                      : "bg-warm-white border border-border text-foreground hover:border-primary"
                                  }`}
                                >
                                  <span>{slot}</span>
                                  {isBooked && (
                                    <span className="no-underline inline-block text-[10px] font-semibold uppercase text-red-500">
                                      Booked
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </motion.div>
              )}

              {/* Step 4: Patient Details */}
              {currentStep === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="font-heading font-bold text-xl text-foreground mb-1">Patient Details</h3>
                  <p className="text-muted text-sm mb-6">Enter the patient&apos;s information</p>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input type="text" value={formData.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Patient's full name"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Phone *</label>
                        <div className="relative">
                          <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                          <input type="tel" value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+91 XXXXX XXXXX"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                          <input type="email" value={formData.email} onChange={(e) => updateField("email", e.target.value)} placeholder="email@example.com"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Age *</label>
                        <input type="number" value={formData.age} onChange={(e) => updateField("age", e.target.value)} placeholder="Age" min="1" max="120"
                          className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-1.5">Gender *</label>
                        <select value={formData.gender} onChange={(e) => updateField("gender", e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
                          <option value="">Select gender</option>
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-1.5">Reason for Visit</label>
                      <textarea rows={3} value={formData.reason} onChange={(e) => updateField("reason", e.target.value)} placeholder="Briefly describe your concern..."
                        className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none" />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Review & Confirm */}
              {currentStep === 5 && (
                <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h3 className="font-heading font-bold text-xl text-foreground mb-1">Review & Confirm</h3>
                  <p className="text-muted text-sm mb-6">Please review your appointment details</p>
                  {submitError && (
                    <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                      {submitError}
                    </div>
                  )}
                  <div className="space-y-4">
                    {[
                      { label: "Department", value: formData.department, step: 1 },
                      { label: "Doctor", value: formData.doctor || "Any Available", step: 2 },
                      { label: "Date", value: formData.date, step: 3 },
                      { label: "Time", value: formData.time, step: 3 },
                      { label: "Patient Name", value: formData.name, step: 4 },
                      { label: "Phone", value: formData.phone, step: 4 },
                      { label: "Email", value: formData.email || "Not provided", step: 4 },
                      { label: "Age", value: formData.age, step: 4 },
                      { label: "Gender", value: formData.gender, step: 4 },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between gap-4 py-2 border-b border-border/50 last:border-0">
                        <span className="text-sm text-muted shrink-0">{item.label}</span>
                        <div className="flex items-center gap-2 text-right min-w-0">
                          <span className="text-sm font-medium text-foreground break-words">{item.value}</span>
                          <button onClick={() => setCurrentStep(item.step)} className="text-xs text-primary hover:underline shrink-0">Edit</button>
                        </div>
                      </div>
                    ))}
                    {formData.reason && (
                      <div className="pt-2">
                        <span className="text-sm text-muted block mb-1">Reason for Visit</span>
                        <p className="text-sm text-foreground bg-warm-white p-3 rounded-lg">{formData.reason}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/50">
              {currentStep > 1 ? (
                <button onClick={prevStep} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground transition-colors">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              ) : (
                <div />
              )}
              {currentStep < 5 ? (
                <button
                  onClick={nextStep}
                  disabled={
                    (currentStep === 1 && !formData.department) ||
                    (currentStep === 3 && (!formData.date || !formData.time)) ||
                    (currentStep === 4 && (!formData.name || !formData.phone || !formData.age || !formData.gender))
                  }
                  className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark disabled:bg-muted disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={isSubmitting} className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:bg-muted disabled:cursor-wait text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-all hover:shadow-lg">
                  <Check className="w-4 h-4" /> {isSubmitting ? "Submitting..." : "Confirm Appointment"}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function BookAppointmentPage() {
  return (
    <Suspense fallback={null}>
      <BookAppointmentContent />
    </Suspense>
  );
}
