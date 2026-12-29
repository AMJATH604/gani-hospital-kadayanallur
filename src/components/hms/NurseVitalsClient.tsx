"use client";

import { useState } from "react";
import { HeartPulse, CheckCircle2, AlertTriangle } from "lucide-react";
import type { HmsOpdToken, HmsVitals } from "@/lib/hms-db";

function getVitalsAlerts(v?: HmsVitals): string[] {
  if (!v) return [];
  const alerts: string[] = [];
  if (v.bp) {
    const parts = v.bp.split("/").map((n) => parseInt(n.trim(), 10));
    if (parts[0] >= 140 || parts[1] >= 90) alerts.push(`High BP (${v.bp})`);
  }
  if (v.temp) {
    const t = parseFloat(v.temp);
    if (!Number.isNaN(t) && t >= 100) alerts.push(`Fever (${v.temp})`);
  }
  if (v.spo2) {
    const s = parseFloat(v.spo2);
    if (!Number.isNaN(s) && s < 95) alerts.push(`Low SpO₂ (${v.spo2})`);
  }
  return alerts;
}

export default function NurseVitalsClient({
  initialTokens,
}: {
  initialTokens: HmsOpdToken[];
}) {
  const [tokens, setTokens] = useState<HmsOpdToken[]>(initialTokens);
  const [selected, setSelected] = useState<HmsOpdToken | null>(
    initialTokens.find((t) => t.status === "waiting") || initialTokens[0] || null
  );
  const [vitals, setVitals] = useState<HmsVitals>(selected?.vitals || {});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const chooseToken = (t: HmsOpdToken) => {
    setSelected(t);
    setVitals(t.vitals || {});
    setSavedMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      const { saveTokenVitals, getTodayOpdTokens } = await import("@/app/hms/actions");
      await saveTokenVitals(selected.id, vitals);
      const fresh = await getTodayOpdTokens();
      setTokens(fresh);
      const updated = fresh.find((x) => x.id === selected.id) || null;
      setSelected(updated);
      setSavedMsg(`Vitals saved for ${selected.tokenCode} (${selected.patientName})`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Nurse Vitals &amp; Triage Station
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Select a checked-in patient token to record BP, Pulse, Temp, SpO₂, Weight, and LMP.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Queue List */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
            Waiting &amp; Active Tokens
          </div>
          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
            {tokens.map((t) => {
              const alerts = getVitalsAlerts(t.vitals);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => chooseToken(t)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2 transition-colors ${
                    selected?.id === t.id ? "bg-[#1B3B7B]/5 border-l-4 border-[#1B3B7B]" : "hover:bg-slate-50"
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      <span className="text-[#1B3B7B] font-bold mr-2">{t.tokenCode}</span>
                      {t.patientName}
                    </p>
                    <p className="text-xs text-slate-500">{t.doctorName}</p>
                    {alerts.length > 0 && (
                      <p className="text-[10px] font-bold text-[#E04F5F] mt-0.5 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> {alerts.join(" · ")}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                      alerts.length > 0
                        ? "bg-rose-50 text-[#E04F5F] border border-rose-200"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.vitals?.bp ? `BP ${t.vitals.bp}` : "No vitals"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Vitals Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          {selected ? (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="font-heading font-bold text-base text-slate-900">
                    {selected.tokenCode} — {selected.patientName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selected.doctorName} · {selected.departmentName}
                  </p>
                </div>
                <HeartPulse className="w-5 h-5 text-[#E04F5F]" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { key: "bp", label: "Blood Pressure", placeholder: "120/80" },
                  { key: "pulse", label: "Pulse (bpm)", placeholder: "78" },
                  { key: "temp", label: "Temperature", placeholder: "98.6°F" },
                  { key: "spo2", label: "SpO₂ (%)", placeholder: "99%" },
                  { key: "weight", label: "Weight", placeholder: "62 kg" },
                  { key: "lmp", label: "LMP (Maternity)", placeholder: "12 Jun 2026" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {f.label}
                    </label>
                    <input
                      type="text"
                      value={vitals[f.key as keyof HmsVitals] || ""}
                      onChange={(e) =>
                        setVitals((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                      placeholder={f.placeholder}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1B3B7B]"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="bg-[#1B3B7B] hover:bg-[#102654] text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                {saving ? "Saving..." : "Save Vitals"}
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-500">No tokens available today.</p>
          )}
        </form>
      </div>
    </div>
  );
}
