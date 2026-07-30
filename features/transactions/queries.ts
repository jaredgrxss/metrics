import "server-only";

import { connectDB } from "@/lib/db";
import { TransactionModel } from "@/lib/db/models/transactions";
import type { Transaction } from "@/lib/db/models/transactions";

export async function fetchUserTransactions(userId: string) {
  await connectDB();

  const transactions = await TransactionModel.find({
    userId,
  })
    .sort({ date: -1, createdAt: -1 })
    .limit(100)
    .lean<Transaction[]>();

  return transactions;
}
