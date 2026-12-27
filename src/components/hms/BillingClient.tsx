"use client";

import { useState } from "react";
import { Receipt, Printer, CheckCircle2, Trash2, Plus } from "lucide-react";
import HospitalLogo from "@/components/shared/HospitalLogo";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import type { HmsInvoice } from "@/lib/hms-db";

export default function BillingClient({
  initialInvoices,
  isAdmin = false,
  prefill,
}: {
  initialInvoices: HmsInvoice[];
  isAdmin?: boolean;
  prefill?: {
    name?: string;
    phone?: string;
    category?: string;
    item?: string;
    amount?: string;
  };
}) {
  const [invoices, setInvoices] = useState<HmsInvoice[]>(initialInvoices);
  const [patientName, setPatientName] = useState(prefill?.name || "");
  const [phone, setPhone] = useState(prefill?.phone || "");
  const [category, setCategory] = useState(prefill?.category || "OPD");
  const [lineItems, setLineItems] = useState<Array<{ label: string; amount: string }>>([
    {
      label: prefill?.item || "Doctor Consultation",
      amount: prefill?.amount || "300",
    },
  ]);
  const [advancePaid, setAdvancePaid] = useState(prefill?.amount || "300");
  const [paymentMode, setPaymentMode] = useState<"upi" | "cash" | "card">("upi");
  const [printInvoice, setPrintInvoice] = useState<HmsInvoice | null>(
    initialInvoices[0] || null
  );
  const [busy, setBusy] = useState(false);

  const reload = async () => {
    const { getHmsInvoices } = await import("@/app/hms/phase2-actions");
    const fresh = await getHmsInvoices();
    setInvoices(fresh);
    if (fresh[0]) setPrintInvoice(fresh[0]);
    else setPrintInvoice(null);
  };

  const handleDeleteInvoice = async (inv: HmsInvoice) => {
    if (!window.confirm(`Delete invoice ${inv.invoiceNo} (${inv.patientName})?`)) return;
    const { deleteHmsInvoice } = await import("@/app/hms/phase2-actions");
    const res = await deleteHmsInvoice(inv.id);
    if (res.success) await reload();
  };

  const computedTotal = lineItems.reduce(
    (sum, it) => sum + (parseInt(it.amount || "0", 10) || 0),
    0
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = lineItems
      .filter((it) => it.label.trim() !== "")
      .map((it) => ({
        label: it.label.trim(),
        amount: parseInt(it.amount || "0", 10) || 0,
      }));
    if (!patientName.trim() || !phone.trim() || validItems.length === 0) return;
    setBusy(true);
    try {
      const { createHmsInvoice } = await import("@/app/hms/phase2-actions");
      await createHmsInvoice({
        patientName,
        phone,
        category,
        items: validItems,
        advancePaid: parseInt(advancePaid || "0", 10) || 0,
        paymentMode,
      });
      setPatientName("");
      setPhone("");
      setLineItems([{ label: "Doctor Consultation", amount: "300" }]);
      setAdvancePaid("300");
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const handleSettle = async (id: number) => {
    const { settleHmsInvoice } = await import("@/app/hms/phase2-actions");
    await settleHmsInvoice(id);
    await reload();
  };

  const totalCollected = invoices.reduce((s, i) => s + i.advancePaid, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Billing, Advances &amp; Receipts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Generate itemized OPD/IPD/Maternity bills (Cash, UPI, Card) and print patient receipts.
          </p>
        </div>
        <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full">
          Total Collected: ₹{totalCollected.toLocaleString("en-IN")}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit print:hidden"
        >
          <h2 className="font-heading font-semibold text-sm text-slate-900 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#E04F5F]" /> Create Invoice / Receipt
          </h2>
          <PatientLookupBar
            onSelect={(p) => {
              setPatientName(p.fullName);
              setPhone(p.phone);
            }}
          />
          <input
            type="text"
            required
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Patient Name *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="OPD">OPD</option>
              <option value="Maternity">Maternity</option>
              <option value="IPD">IPD Room</option>
              <option value="Scan/Lab">Scan / Lab</option>
            </select>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as "upi" | "cash" | "card")}
              className="px-2.5 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="upi">UPI</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
            </select>
          </div>
          {/* Multi-Item Line Builder */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Bill Line Items
              </span>
              <button
                type="button"
                onClick={() =>
                  setLineItems((prev) => [...prev, { label: "", amount: "0" }])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B3B7B] hover:underline"
              >
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>
            {lineItems.map((it, idx) => (
              <div key={idx} className="flex gap-1.5 items-center">
                <input
                  type="text"
                  value={it.label}
                  onChange={(e) =>
                    setLineItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r))
                    )
                  }
                  placeholder="Service / Room / Lab / Rx"
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="number"
                  value={it.amount}
                  onChange={(e) =>
                    setLineItems((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, amount: e.target.value } : r))
                    )
                  }
                  placeholder="₹"
                  className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                {lineItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setLineItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-[#E04F5F]"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Total (₹)</label>
              <input
                type="number"
                readOnly
                value={computedTotal}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-[#102654]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Paid / Advance (₹)</label>
              <input
                type="number"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-[#1B3B7B] hover:bg-[#102654] text-white py-2.5 rounded-xl text-sm font-semibold"
          >
            {busy ? "Generating..." : "Save & Generate Bill"}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-5">
          {/* Invoices List */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden print:hidden">
            <div className="px-5 py-4 border-b border-slate-100 font-heading font-semibold text-sm text-slate-900">
              Recent Bills &amp; Advances
            </div>
            <div className="divide-y divide-slate-100">
              {invoices.map((inv) => {
                const balance = Math.max(0, inv.totalAmount - inv.advancePaid);
                return (
                  <div
                    key={inv.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        <span className="font-mono text-[#1B3B7B] mr-2">{inv.invoiceNo}</span>
                        {inv.patientName}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {inv.category} · Total: ₹{inv.totalAmount} · Paid: ₹{inv.advancePaid} ({inv.paymentMode.toUpperCase()})
                        {balance > 0 ? ` · Balance: ₹${balance}` : ""}
                        {inv.createdAt &&
                          ` · ${new Date(inv.createdAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full uppercase ${
                          inv.status === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {inv.status}
                      </span>
                      {balance > 0 && (
                        <button
                          type="button"
                          onClick={() => handleSettle(inv.id)}
                          className="text-[11px] font-semibold px-2.5 py-1 rounded bg-[#1B3B7B] text-white"
                        >
                          Settle ₹{balance}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setPrintInvoice(inv);
                          setTimeout(() => window.print(), 100);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded border border-slate-200 hover:border-[#1B3B7B]"
                      >
                        <Printer className="w-3 h-3" /> Print
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDeleteInvoice(inv)}
                          className="inline-flex items-center text-[11px] font-semibold px-2 py-1 rounded bg-rose-50 text-[#E04F5F] hover:bg-rose-100"
                          title="Delete Invoice (Admin Only)"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Printable Receipt Preview */}
          {printInvoice && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-start justify-between border-b-2 border-[#1B3B7B] pb-3">
                <div className="flex items-center gap-3">
                  <HospitalLogo className="w-11 h-11 shrink-0" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1B3B7B]">
                      GANI HOSPITAL — RECEIPT
                    </h3>
                    <p className="text-xs text-slate-500">
                      314-A, Main Bazaar Road, Kadayanallur · Ph: 7695858677 / 04633 - 299300
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <p className="font-mono font-bold text-slate-900">{printInvoice.invoiceNo}</p>
                  <p className="text-slate-500 uppercase">{printInvoice.paymentMode}</p>
                  {printInvoice.createdAt && (
                    <p className="text-[11px] text-slate-500">
                      {new Date(printInvoice.createdAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>
              </div>

              <div className="text-xs sm:text-sm flex justify-between">
                <span>
                  <strong>Patient:</strong> {printInvoice.patientName} ({printInvoice.phone})
                </span>
                <span>
                  <strong>Category:</strong> {printInvoice.category}
                </span>
              </div>

              <table className="w-full text-xs sm:text-sm border-t border-b border-slate-200">
                <tbody>
                  {printInvoice.items.map((it, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="py-2">{it.label}</td>
                      <td className="py-2 text-right font-semibold tabular-nums">
                        ₹{it.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-between items-center text-sm font-bold text-slate-900">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs">
                  <CheckCircle2 className="w-4 h-4" /> Paid: ₹{printInvoice.advancePaid.toLocaleString("en-IN")}
                </span>
                <span>Total: ₹{printInvoice.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
