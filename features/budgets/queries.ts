"server-only";

import {
  calculateBudgetCategorySummaries,
  calculateBudgetOverview,
  type BudgetCategorySummary,
  type BudgetOverview,
} from "@/features/budgets/calculations";

import { connectDB } from "@/lib/db";
import { BudgetModel } from "@/lib/db/models/budgets";
import {
  TransactionModel,
  type Transaction,
} from "@/lib/db/models/transactions";
import { addUtcDays } from "@/lib/date-utils";

export type BudgetTransaction = Pick<
  Transaction,
  "amount" | "date" | "category"
>;

export type DashboardBudgetContext =
  | { configured: false }
  | {
      configured: true;
      month: string;
      asOfDate: string;
      overview: Pick<
        BudgetOverview,
        | "budgetAmount"
        | "totalSpent"
        | "remainingBudget"
        | "percentUsed"
        | "projectedMonthEndSpend"
        | "status"
      >;
      categories: BudgetCategorySummary[];
    };

export async function getActiveUserBudget(userId: string) {
  await connectDB();

  return BudgetModel.findOne({ userId, active: true }).lean();
}

export async function fetchTransactionsForMonth(
  userId: string,
  month: number,
  year: number,
  asOfDate?: Date,
) {
  await connectDB();

  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const nextMonthStart = new Date(Date.UTC(year, month, 1));
  const isCurrentMonth =
    asOfDate?.getUTCFullYear() === year && asOfDate.getUTCMonth() + 1 === month;
  const asOfExclusive = isCurrentMonth
    ? new Date(Date.UTC(year, month - 1, asOfDate.getUTCDate() + 1))
    : nextMonthStart;
  const transactionEnd =
    asOfExclusive < nextMonthStart ? asOfExclusive : nextMonthStart;

  return TransactionModel.find({
    userId,
    date: {
      $gte: monthStart,
      $lt: transactionEnd,
    },
    amount: { $gt: 0 },
    category: { $ne: "TRANSFER_OUT" },
    pending: false,
  })
    .select({ amount: 1, date: 1, category: 1, _id: 0 })
    .sort({ date: -1 })
    .lean<BudgetTransaction[]>();
}

export async function getDashboardBudgetContext(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<DashboardBudgetContext> {
  const selectedPeriodEnd = addUtcDays(endDate, -1);
  const now = new Date();
  const asOfDate = selectedPeriodEnd < now ? selectedPeriodEnd : now;
  const month = startDate.getUTCMonth() + 1;
  const year = startDate.getUTCFullYear();

  const [budget, transactions] = await Promise.all([
    getActiveUserBudget(userId),
    fetchTransactionsForMonth(userId, month, year, asOfDate),
  ]);

  if (!budget) {
    return { configured: false };
  }

  const overview = calculateBudgetOverview(budget, transactions, asOfDate);

  return {
    configured: true,
    month: `${year}-${String(month).padStart(2, "0")}`,
    asOfDate: asOfDate.toISOString(),
    overview: {
      budgetAmount: overview.budgetAmount,
      totalSpent: overview.totalSpent,
      remainingBudget: overview.remainingBudget,
      percentUsed: overview.percentUsed,
      projectedMonthEndSpend: overview.projectedMonthEndSpend,
      status: overview.status,
    },
    categories: calculateBudgetCategorySummaries(
      budget.categories,
      transactions,
    ),
  };
}
