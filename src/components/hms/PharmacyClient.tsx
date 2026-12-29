"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Pill,
  AlertTriangle,
  Plus,
  Minus,
  Search,
  PackageCheck,
  Trash2,
  ClipboardList,
  Receipt,
  CheckCircle2,
} from "lucide-react";
import PatientLookupBar from "@/components/hms/PatientLookupBar";
import type { HmsOpdToken, HmsPharmacyItem } from "@/lib/hms-db";

interface Props {
  initialItems: HmsPharmacyItem[];
  rxTokens?: HmsOpdToken[];
}

export default function PharmacyClient({ initialItems, rxTokens = [] }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<HmsPharmacyItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  // Add item form
  const [medicineName, setMedicineName] = useState("");
  const [category, setCategory] = useState("Tablets");
  const [stockQty, setStockQty] = useState("50");
  const [reorderLevel, setReorderLevel] = useState("15");
  const [expiryDate, setExpiryDate] = useState("2027-06-30");
  const [unitPrice, setUnitPrice] = useState("25");

  // Quick Pharmacy Sale (POS)
  const [salePatient, setSalePatient] = useState("");
  const [salePhone, setSalePhone] = useState("");
  const [saleMode, setSaleMode] = useState<"upi" | "cash" | "card">("upi");
  const [saleLines, setSaleLines] = useState<Array<{ itemId: number; qty: number }>>([]);
  const [selling, setSelling] = useState(false);
  const [saleNotice, setSaleNotice] = useState<string | null>(null);

  async function handleCompleteSale(e: React.FormEvent) {
    e.preventDefault();
    const resolved = saleLines
      .map((l) => {
        const found = items.find((i) => i.id === l.itemId);
        return found
          ? {
              itemId: found.id,
              medicineName: found.medicineName,
              qty: Math.max(1, l.qty),
              unitPrice: found.unitPrice,
            }
          : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (resolved.length === 0) return;

    setSelling(true);
    setSaleNotice(null);
    try {
      const { recordPharmacySale, getHmsPharmacyItems } = await import(
        "@/app/hms/phase3-actions"
      );
      const res = await recordPharmacySale({
        patientName: salePatient || "Walk-In Pharmacy",
        phone: salePhone || "—",
        paymentMode: saleMode,
        items: resolved,
      });
      if (res.success) {
        setSaleNotice(
          `Sale recorded (${res.invoiceNo}) · ₹${res.totalAmount?.toLocaleString("en-IN")} (${saleMode.toUpperCase()}) — Stock deducted & synced to Reports.`
        );
        setSaleLines([]);
        setSalePatient("");
        setSalePhone("");
        setItems(await getHmsPharmacyItems());
        router.refresh();
      }
    } finally {
      setSelling(false);
    }
  }

  const saleTotal = saleLines.reduce((sum, l) => {
    const found = items.find((i) => i.id === l.itemId);
    return sum + (found ? found.unitPrice * Math.max(1, l.qty) : 0);
  }, 0);

  const lowStockItems = items.filter((i) => i.stockQty <= i.reorderLevel);
  const expiringSoonItems = items.filter((i) => {
    if (!i.expiryDate) return false;
    const exp = new Date(`${i.expiryDate}T00:00:00`).getTime();
    if (Number.isNaN(exp)) return false;
    const diffDays = (exp - Date.now()) / 86400000;
    return diffDays <= 60;
  });

  const filtered = items.filter((i) => {
    if (onlyLowStock && i.stockQty > i.reorderLevel) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        i.medicineName.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function handleAdjust(id: number, delta: number) {
    setBusyId(id);
    try {
      const { adjustPharmacyStock, getHmsPharmacyItems } = await import(
        "@/app/hms/phase3-actions"
      );
      await adjustPharmacyStock(id, delta);
      const fresh = await getHmsPharmacyItems();
      setItems(fresh);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteItem(item: HmsPharmacyItem) {
    if (!window.confirm(`Delete medicine "${item.medicineName}" from inventory?`)) return;
    setBusyId(item.id);
    try {
      const { deletePharmacyItem, getHmsPharmacyItems } = await import(
        "@/app/hms/phase3-actions"
      );
      await deletePharmacyItem(item.id);
      const fresh = await getHmsPharmacyItems();
      setItems(fresh);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!medicineName.trim()) return;
    setCreating(true);
    try {
      const { addPharmacyItem, getHmsPharmacyItems } = await import(
        "@/app/hms/phase3-actions"
      );
      await addPharmacyItem({
        medicineName: medicineName.trim(),
        category,
        stockQty: Math.max(0, Number(stockQty) || 0),
        reorderLevel: Math.max(0, Number(reorderLevel) || 0),
        expiryDate,
        unitPrice: Math.max(0, Number(unitPrice) || 0),
      });
      const fresh = await getHmsPharmacyItems();
      setItems(fresh);
      setMedicineName("");
      router.refresh();
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#102654]">
            Pharmacy Inventory & Dispensing
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track 24/7 pharmacy stock, dispense prescriptions, and monitor low-stock reorder alerts.
          </p>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-[#1B3B7B] border border-blue-200">
            <PackageCheck className="w-3.5 h-3.5" />
            {items.length} SKUs
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-[#E04F5F] border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5" />
            {lowStockItems.length} Low Stock
          </span>
        </div>
      </div>

      {/* Today's Doctor Rx Queue */}
      {rxTokens.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#102654] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#E04F5F]" />
              Today&apos;s Doctor Prescriptions (Rx Queue · {rxTokens.length})
            </h2>
            <span className="text-[11px] text-slate-500">
              Synced live from Doctor Desk
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rxTokens.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1B3B7B]">
                    {t.tokenCode} · {t.patientName} ({t.phone})
                  </span>
                  <span className="text-[11px] text-slate-500">{t.doctorName}</span>
                </div>
                <pre className="text-xs font-mono text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 whitespace-pre-wrap">
                  {t.prescription}
                </pre>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSalePatient(t.patientName);
                      setSalePhone(t.phone);
                      if (items.length > 0 && saleLines.length === 0) {
                        setSaleLines([{ itemId: items[0].id, qty: 1 }]);
                      }
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#1B3B7B] text-white hover:bg-[#102654]"
                  >
                    Load Patient into Sale →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Pharmacy Sale (POS) */}
      <form
        onSubmit={handleCompleteSale}
        className="bg-white border-2 border-[#1B3B7B]/20 rounded-2xl p-5 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#102654] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#E04F5F]" />
            Quick Pharmacy Sale (Auto-Deducts Stock &amp; Syncs Revenue)
          </h2>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setSaleLines((prev) => [
                  ...prev,
                  { itemId: items[0].id, qty: 1 },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B3B7B] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Medicine to Bill
            </button>
          )}
        </div>

        {saleNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saleNotice}</span>
          </div>
        )}

        <PatientLookupBar
          onSelect={(p) => {
            setSalePatient(p.fullName);
            setSalePhone(p.phone);
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Patient Name (or Walk-In)"
            value={salePatient}
            onChange={(e) => setSalePatient(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <input
            type="tel"
            placeholder="Mobile Number"
            value={salePhone}
            onChange={(e) => setSalePhone(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl"
          />
          <select
            value={saleMode}
            onChange={(e) => setSaleMode(e.target.value as "upi" | "cash" | "card")}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
          >
            <option value="upi">UPI / QR</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </select>
        </div>

        {saleLines.length > 0 && (
          <div className="space-y-2">
            {saleLines.map((line, idx) => {
              const med = items.find((i) => i.id === line.itemId);
              return (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <select
                    value={line.itemId}
                    onChange={(e) =>
                      setSaleLines((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, itemId: Number(e.target.value) } : r
                        )
                      )
                    }
                    className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.medicineName} (₹{it.unitPrice} · Stock: {it.stockQty})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={line.qty}
                    onChange={(e) =>
                      setSaleLines((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, qty: Math.max(1, Number(e.target.value) || 1) } : r
                        )
                      )
                    }
                    className="w-20 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                  <span className="text-xs font-bold text-[#102654] w-20 text-right">
                    ₹{((med?.unitPrice || 0) * line.qty).toLocaleString("en-IN")}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSaleLines((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-1.5 rounded-lg bg-rose-50 text-[#E04F5F]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-sm font-bold text-[#102654]">
                Sale Total: ₹{saleTotal.toLocaleString("en-IN")}
              </span>
              <button
                type="submit"
                disabled={selling}
                className="px-4 py-2 rounded-xl bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold disabled:opacity-50"
              >
                {selling ? "Processing..." : "Complete Sale & Deduct Stock"}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Low Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#E04F5F] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#102654]">
                Low-Stock Reorder Alert ({lowStockItems.length} items)
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {lowStockItems.map((i) => `${i.medicineName} (${i.stockQty})`).join(" • ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOnlyLowStock((prev) => !prev)}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-semibold text-[#E04F5F] hover:bg-rose-100/60 shrink-0"
          >
            {onlyLowStock ? "Show All Items" : "Filter Low Stock"}
          </button>
        </div>
      )}

      {/* Expiring Soon (< 60 Days) Banner */}
      {expiringSoonItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-950">
              Expiring Soon / Expired (&le; 60 Days · {expiringSoonItems.length} items)
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              {expiringSoonItems.map((i) => `${i.medicineName} (Exp: ${i.expiryDate})`).join(" • ")}
            </p>
          </div>
        </div>
      )}

      {/* Add Medicine Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-[#1B3B7B]/10 text-[#1B3B7B] flex items-center justify-center">
            <Pill className="w-4 h-4" />
          </div>
          <h2 className="text-sm font-bold text-[#102654] uppercase tracking-wider">
            Add Medicine / Consumable
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            required
            placeholder="Medicine Name & Strength"
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
            className="lg:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          >
            <option value="Tablets">Tablets</option>
            <option value="Injections">Injections</option>
            <option value="Syrups & Drops">Syrups & Drops</option>
            <option value="OBG / Maternity">OBG / Maternity</option>
            <option value="IV Fluids">IV Fluids</option>
            <option value="Consumables">Consumables</option>
          </select>
          <input
            type="number"
            min={0}
            required
            placeholder="Stock Qty"
            value={stockQty}
            onChange={(e) => setStockQty(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="number"
            min={0}
            required
            placeholder="Unit ₹"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
          <input
            type="date"
            required
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Reorder Alert Threshold:</span>
            <input
              type="number"
              min={0}
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
              className="w-20 px-2.5 py-1 text-xs border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B7B] hover:bg-[#102654] text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {creating ? "Adding..." : "Add to Inventory"}
          </button>
        </div>
      </form>

      {/* Search */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search medicine or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B3B7B]/20 focus:border-[#1B3B7B]"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Medicine</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Unit Price</th>
                <th className="py-3.5 px-4">Expiry</th>
                <th className="py-3.5 px-4 text-right">Dispense / Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No pharmacy items found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isLow = item.stockQty <= item.reorderLevel;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-semibold text-[#102654]">
                        {item.medicineName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            isLow
                              ? "bg-rose-50 text-[#E04F5F] border border-rose-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {item.stockQty} units
                          {isLow && " (Low)"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        ₹{item.unitPrice}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 text-xs">
                        {item.expiryDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === item.id || item.stockQty <= 0}
                            onClick={() => handleAdjust(item.id, -1)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E04F5F] text-xs font-semibold transition-colors disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                            Dispense 1
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleAdjust(item.id, 10)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B3B7B]/10 hover:bg-[#1B3B7B]/20 text-[#1B3B7B] text-xs font-semibold transition-colors disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                            Restock +10
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleDeleteItem(item)}
                            className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E04F5F] transition-colors disabled:opacity-40"
                            title="Delete Medicine"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
