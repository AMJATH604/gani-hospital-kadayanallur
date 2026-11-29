"use client";

import { MessageCircle } from "lucide-react";
import { formatWhatsAppNumber, HOSPITAL } from "@/lib/constants";

interface WhatsAppButtonProps {
  whatsapp?: string;
}

export default function WhatsAppButton({ whatsapp }: WhatsAppButtonProps) {
  const number = formatWhatsAppNumber(whatsapp, HOSPITAL.whatsapp);
  const message = encodeURIComponent(
    `Hello! I'd like to know more about Gani Hospital services.`
  );
  const whatsappUrl = `https://wa.me/${number}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-12 h-12 sm:w-14 sm:h-14 bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-full flex items-center justify-center shadow-lg whatsapp-pulse transition-transform hover:scale-110"
      aria-label="Contact via WhatsApp"
    >
      <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
    </a>
  );
}
