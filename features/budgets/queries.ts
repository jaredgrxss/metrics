"server-only";

import { connectDB } from "@/lib/db";
import { BudgetModel } from "@/lib/db/models/budgets";

export async function getActiveUserBudget(userId: string) {
  await connectDB();

  return BudgetModel.findOne({ userId, active: true }).lean();
}
