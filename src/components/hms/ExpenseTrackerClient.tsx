"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Wallet } from "lucide-react";
import type { HmsExpense } from "@/lib/hms-db";

const EXPENSE_CATEGORIES = [
  "Pharmacy Purchase",
  "Visiting Doctor Payout",
  "Staff Salary / Allowance",
  "Lab Reagents & Consumables",
  "Electricity / Generator / Maint.",
  "Misc / Other",
];

export default function ExpenseTrackerClient({
  initialExpenses,
  todayDate,
}: {
  initialExpenses: HmsExpense[];
  todayDate: string;
}) {
  const router = useRouter();
  const [expenses, setExpenses] = useState<HmsExpense[]>(initialExpenses);
  const [expenseDate, setExpenseDate] = useState(todayDate);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "bank">("cash");
  const [busy, setBusy] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    setBusy(true);
    try {
      const { addHmsExpense, getHmsExpenses } = await import(
        "@/app/hms/reports-actions"
      );
      await addHmsExpense({
        expenseDate,
        category,
        description,
        amount: num,
        paymentMode,
      });
      setDescription("");
      setAmount("");
      setExpenses(await getHmsExpenses());
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(exp: HmsExpense) {
    if (!window.confirm(`Delete expense "${exp.category}" (₹${exp.amount})?`)) return;
    setBusy(true);
    try {
      const { deleteHmsExpense, getHmsExpenses } = await import(
        "@/app/hms/reports-actions"
      );
      await deleteHmsExpense(exp.id);
      setExpenses(await getHmsExpenses());
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#102654] flex items-center gap-2">
            <Wallet className="w-4 h-4 text-[#E04F5F]" />
            Hospital Expenses &amp; Cash Outflows
          </h2>
          <p className="text-xs text-slate-500">
            Record medicine purchases, visiting doctor payouts, salaries, and daily operating costs.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="print:hidden p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center"
      >
        <input
          type="date"
          required
          value={expenseDate}
          onChange={(e) => setExpenseDate(e.target.value)}
          className="lg:col-span-2 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="lg:col-span-3 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Description / Bill No."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="lg:col-span-3 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        />
        <input
          type="number"
          min={1}
          required
          placeholder="₹ Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="lg:col-span-2 w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        />
        <select
          value={paymentMode}
          onChange={(e) => setPaymentMode(e.target.value as "cash" | "upi" | "bank")}
          className="lg:col-span-1 w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white"
        >
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
          <option value="bank">Bank</option>
        </select>
        <button
          type="submit"
          disabled={busy}
          className="lg:col-span-1 w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#E04F5F] hover:bg-[#c83e4e] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" /> Add
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Mode</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-right print:hidden">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-slate-400">
                  No expenses recorded for this period.
                </td>
              </tr>
            ) : (
              expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                    {exp.expenseDate}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#102654]">
                    {exp.category}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {exp.description || "—"}
                  </td>
                  <td className="py-3 px-4 uppercase text-xs font-semibold text-slate-600">
                    {exp.paymentMode}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-[#E04F5F]">
                    ₹{exp.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-4 text-right print:hidden">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(exp)}
                      className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E04F5F]"
                      title="Delete Expense"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
