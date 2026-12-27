"use server";

import {
  ensureHmsTables,
  getHmsPool,
  mapTokenRow,
  type HmsExpense,
  type HmsOpdToken,
} from "@/lib/hms-db";
import { getHmsSession } from "@/lib/hms-auth";

export async function getHmsExpenses(
  fromDate?: string,
  toDate?: string
): Promise<HmsExpense[]> {
  await ensureHmsTables();
  const pool = getHmsPool();

  const res =
    fromDate && toDate
      ? await pool.query(
          `SELECT * FROM hms_expenses
           WHERE expense_date >= $1 AND expense_date <= $2
           ORDER BY expense_date DESC, id DESC`,
          [fromDate, toDate]
        )
      : await pool.query(
          "SELECT * FROM hms_expenses ORDER BY expense_date DESC, id DESC LIMIT 100"
        );

  return res.rows.map((r) => ({
    id: Number(r.id),
    expenseDate: String(r.expense_date || ""),
    category: String(r.category || "Misc"),
    description: String(r.description || ""),
    amount: Number(r.amount || 0),
    paymentMode: String(r.payment_mode || "cash") as HmsExpense["paymentMode"],
    recordedBy: String(r.recorded_by || ""),
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  }));
}

export async function addHmsExpense(input: {
  expenseDate: string;
  category: string;
  description: string;
  amount: number;
  paymentMode: "cash" | "upi" | "bank";
}): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || session.role !== "admin") {
    return { success: false, error: "Only Administrator can record hospital expenses." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query(
    `INSERT INTO hms_expenses (expense_date, category, description, amount, payment_mode, recorded_by)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [
      input.expenseDate,
      input.category,
      input.description.trim(),
      Math.max(0, Math.round(input.amount)),
      input.paymentMode,
      session.name,
    ]
  );
  return { success: true };
}

export async function deleteHmsExpense(
  id: number
): Promise<{ success: boolean; error?: string }> {
  const session = await getHmsSession();
  if (!session || session.role !== "admin") {
    return { success: false, error: "Only Administrator can delete expenses." };
  }
  await ensureHmsTables();
  const pool = getHmsPool();
  await pool.query("DELETE FROM hms_expenses WHERE id = $1", [id]);
  return { success: true };
}

export async function getOpdTokensInRange(
  fromDate: string,
  toDate: string
): Promise<HmsOpdToken[]> {
  await ensureHmsTables();
  const pool = getHmsPool();
  const res = await pool.query(
    `SELECT * FROM hms_opd_tokens
     WHERE queue_date >= $1 AND queue_date <= $2
     ORDER BY id DESC`,
    [fromDate, toDate]
  );
  return res.rows.map((r) => mapTokenRow(r as Record<string, unknown>));
}
