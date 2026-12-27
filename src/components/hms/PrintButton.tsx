"use client";

import { Printer } from "lucide-react";

export default function PrintButton({ label = "Print Shift Report" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B7B] hover:bg-[#102654] text-white text-sm font-semibold transition-colors"
    >
      <Printer className="w-4 h-4" />
      {label}
    </button>
  );
}
