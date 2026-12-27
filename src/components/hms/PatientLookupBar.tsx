"use client";

import { useState } from "react";
import { Search } from "lucide-react";

export interface LookedUpPatient {
  id: number;
  uhid: string;
  fullName: string;
  phone: string;
  age: number | null;
  gender: string | null;
}

export default function PatientLookupBar({
  onSelect,
  placeholder = "Lookup UHID or Phone (e.g. GH-2026-0001 or 9876543210)",
}: {
  onSelect: (patient: LookedUpPatient) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFind() {
    if (!query.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      const { lookupPatientForOpd } = await import("@/app/hms/actions");
      const res = await lookupPatientForOpd(query);
      if (res.found && res.patient) {
        onSelect(res.patient);
        setMsg(`Loaded ${res.patient.uhid} · ${res.patient.fullName}`);
      } else {
        setMsg("No registered UHID found for that query.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1.5">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleFind();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#1B3B7B]"
        />
        <button
          type="button"
          disabled={busy}
          onClick={handleFind}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] hover:bg-[#102654] text-white text-xs font-semibold disabled:opacity-50"
        >
          <Search className="w-3.5 h-3.5" /> {busy ? "..." : "Find"}
        </button>
      </div>
      {msg && <p className="text-[11px] font-medium text-[#1B3B7B]">{msg}</p>}
    </div>
  );
}
