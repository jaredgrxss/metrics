"server-only";

import { connectDB } from "@/lib/db";
import { BudgetModel } from "@/lib/db/models/budgets";
import {
  TransactionModel,
  type Transaction,
} from "@/lib/db/models/transactions";

export type BudgetTransaction = Pick<
  Transaction,
  "amount" | "date" | "category"
>;

export async function getActiveUserBudget(userId: string) {
  await connectDB();

  return BudgetModel.findOne({ userId, active: true }).lean();
}

export async function fetchTransactionsForMonth(
  userId: string,
  month: number,
  year: number,
) {
  await connectDB();

  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const nextMonthStart = new Date(Date.UTC(year, month, 1));

  return TransactionModel.find({
    userId,
    date: {
      $gte: monthStart,
      $lt: nextMonthStart,
    },
    amount: { $gt: 0 },
    category: { $ne: "TRANSFER_OUT" },
    pending: false,
  })
    .select({ amount: 1, date: 1, category: 1, _id: 0 })
    .sort({ date: -1 })
    .lean<BudgetTransaction[]>();
}
