"server-only";

import { connectDB } from "@/lib/db";
import { FinancialAccountModel } from "@/lib/db/models/financial_accounts";

export async function fetchAccounts(userId: string) {
  await connectDB();

  const accounts = await FinancialAccountModel.find({
    userId,
    isActive: true,
  })
    .sort({ name: 1 })
    .lean();

  return accounts;
}
