"use client";

import { useState } from "react";
import { Receipt, Printer, CheckCircle2, Trash2, Plus, Search } from "lucide-react";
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
  const [billSearch, setBillSearch] = useState("");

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
          {/* Quick Service Presets */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "OPD Consultation", amount: "300" },
              { label: "CBC Lab Test", amount: "350" },
              { label: "USG Scan", amount: "800" },
              { label: "AC Room (1 Day)", amount: "2000" },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setLineItems((prev) => [...prev, { label: preset.label, amount: preset.amount }])
                }
                className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-[#1B3B7B] hover:text-white text-[11px] font-semibold text-slate-700 transition-colors"
              >
                + {preset.label} ₹{preset.amount}
              </button>
            ))}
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

        <div className="lg:col-span-8 space-y-5 print:col-span-12">
          {/* Invoices List */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden print:hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <span className="font-heading font-semibold text-sm text-slate-900">
                Recent Bills &amp; Advances
              </span>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={billSearch}
                  onChange={(e) => setBillSearch(e.target.value)}
                  placeholder="Search name, phone, INV..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B3B7B]"
                />
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {invoices
                .filter((inv) => {
                  if (!billSearch.trim()) return true;
                  const q = billSearch.toLowerCase();
                  return (
                    inv.patientName.toLowerCase().includes(q) ||
                    inv.phone.toLowerCase().includes(q) ||
                    inv.invoiceNo.toLowerCase().includes(q)
                  );
                })
                .map((inv) => {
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

          {/* Printable Medical Receipt Preview */}
          {printInvoice && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 print:border-0 print:p-0 text-slate-900">
              <div className="flex items-start justify-between border-b-2 border-[#1B3B7B] pb-4 gap-4">
                <div className="flex items-center gap-3.5">
                  <HospitalLogo className="w-12 h-12 shrink-0" />
                  <div>
                    <h3 className="font-sans text-xl font-bold tracking-tight text-[#1B3B7B]">
                      GANI HOSPITAL
                    </h3>
                    <p className="text-xs font-semibold text-slate-700">
                      Maternity, Child Care &amp; Multi-Specialty Hospital · 24/7 Emergency
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      314-A, Main Bazaar Road, Kadayanallur · Cell: 7695858677 · Ph: 04633 - 299300
                    </p>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <span className="inline-block px-2.5 py-0.5 rounded bg-[#1B3B7B] text-white text-xs font-bold uppercase tracking-wider mb-1">
                    Official Receipt
                  </span>
                  <p className="font-mono font-bold text-slate-900">{printInvoice.invoiceNo}</p>
                  <p className="text-xs font-semibold text-slate-700 uppercase">
                    Mode: {printInvoice.paymentMode}
                  </p>
                  {printInvoice.createdAt && (
                    <p className="text-xs text-slate-600">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm">
                <div>
                  <span className="text-slate-600">Patient Name:</span>{" "}
                  <strong className="text-slate-900">{printInvoice.patientName}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Mobile:</span>{" "}
                  <strong className="text-slate-900">{printInvoice.phone}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Department / Category:</span>{" "}
                  <strong className="text-slate-900">{printInvoice.category}</strong>
                </div>
                <div>
                  <span className="text-slate-600">Payment Status:</span>{" "}
                  <strong className="uppercase text-emerald-700">{printInvoice.status}</strong>
                </div>
              </div>

              <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3 text-left border-b border-slate-200">
                      Particulars / Medical Service
                    </th>
                    <th className="py-2.5 px-3 text-right border-b border-slate-200">
                      Amount (₹)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {printInvoice.items.map((it, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="py-2.5 px-3 font-medium text-slate-900">{it.label}</td>
                      <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-slate-900">
                        ₹{it.amount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-slate-200 text-base font-bold text-slate-900">
                <span className="inline-flex items-center gap-1.5 text-emerald-700 text-sm">
                  <CheckCircle2 className="w-4 h-4" /> Amount Paid: ₹{printInvoice.advancePaid.toLocaleString("en-IN")}
                </span>
                {printInvoice.totalAmount - printInvoice.advancePaid > 0 && (
                  <span className="text-sm text-[#E04F5F]">
                    Balance Due: ₹{(printInvoice.totalAmount - printInvoice.advancePaid).toLocaleString("en-IN")}
                  </span>
                )}
                <span>Total Bill: ₹{printInvoice.totalAmount.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex items-end justify-between pt-6 text-xs text-slate-600">
                <p>Thank you for choosing Gani Hospital. Wishing you a speedy recovery.</p>
                <div className="text-center border-t border-slate-300 pt-1.5 px-4">
                  <p className="font-semibold text-slate-800">Authorized Signatory</p>
                  <p>Billing &amp; Accounts</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
