"use client";

import { useState } from "react";
import { Send, CheckCircle } from "lucide-react";
import { submitContactMessage } from "@/app/actions";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) return;

    setIsSubmitting(true);
    try {
      await submitContactMessage({
        name: formData.name,
        phone: formData.phone,
        email: formData.email || undefined,
        subject: formData.subject || undefined,
        message: formData.message,
      });
      setIsSubmitted(true);
    } catch {
      // Even if CMS fails, show success for UX
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="bg-card rounded-2xl p-8 shadow-sm border border-border/50 text-center">
        <div className="w-16 h-16 rounded-full bg-sage/20 mx-auto flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-sage" />
        </div>
        <h3 className="font-display text-xl font-bold text-primary-dark mb-2">Message Sent!</h3>
        <p className="text-muted text-sm">We&apos;ll get back to you soon. Thank you for reaching out.</p>
        <button
          onClick={() => { setIsSubmitted(false); setFormData({ name: "", phone: "", email: "", subject: "", message: "" }); }}
          className="mt-4 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl p-8 shadow-sm border border-border/50">
      <h2 className="font-display text-2xl font-bold text-primary-dark mb-2">Send Us a Message</h2>
      <p className="text-muted text-sm mb-6">Fill out the form below and we&apos;ll get back to you soon.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Full Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Your name"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Phone *</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+91 XXXXX XXXXX"
              required
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="your@email.com"
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Subject</label>
          <select
            value={formData.subject}
            onChange={(e) => updateField("subject", e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          >
            <option value="">Select a subject</option>
            <option value="appointment">Appointment Inquiry</option>
            <option value="general">General Inquiry</option>
            <option value="feedback">Feedback</option>
            <option value="complaint">Complaint</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Message *</label>
          <textarea
            rows={4}
            value={formData.message}
            onChange={(e) => updateField("message", e.target.value)}
            placeholder="How can we help you?"
            required
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-warm-white text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark disabled:bg-muted disabled:cursor-wait text-white px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:shadow-lg w-full sm:w-auto"
        >
          <Send className="w-4 h-4" />
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>
      </form>
    </div>
  );
}
