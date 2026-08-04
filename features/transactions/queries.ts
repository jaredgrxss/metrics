import "server-only";

import { connectDB } from "@/lib/db";
import { TransactionModel } from "@/lib/db/models/transactions";
import { FinancialAccountModel } from "@/lib/db/models/financial_accounts";
import type { Transaction } from "@/lib/db/models/transactions";
import mongoose from "mongoose";

type TransactionWithAccount = Omit<Transaction, "financialAccountId"> & {
  _id: mongoose.Types.ObjectId;
  financialAccountId: {
    _id: mongoose.Types.ObjectId;
    name: string;
  };
};
export async function fetchUserTransactions(userId: string) {
  await connectDB();

  const transactions = await TransactionModel.find({
    userId,
    amount: { $gt: 0 },
    category: { $ne: "TRANSFER_OUT" },
  })
    .populate({
      path: "financialAccountId",
      select: "name",
      model: FinancialAccountModel,
    })
    .sort({ date: -1, createdAt: -1 })
    .limit(1000)
    .lean<TransactionWithAccount[]>();

  return transactions;
}
