import type { Budget } from "@/lib/db/models/budgets";
import type { BudgetTransaction } from "@/features/budgets/queries";
import {
  budgetCategories,
  mapPlaidCategory,
  type BudgetCategory,
} from "@/features/budgets/categories";

export type BudgetStatus = "on-track" | "watch" | "over-budget" | "no-activity";

export type BudgetOverview = {
  budgetAmount: number;
  totalSpent: number;
  percentUsed: number;
  remainingBudget: number;
  daysInMonth: number;
  elapsedDays: number;
  daysRemaining: number;
  dailyAverage: number;
  dailyPace: number;
  paceDifference: number;
  remainingDailyAllowance: number;
  projectedMonthEndSpend: number;
  status: BudgetStatus;
};

export type BudgetCategorySummary = {
  category: BudgetCategory;
  label: string;
  spent: number;
  limit: number;
  percentUsed: number;
  transactionCount: number;
};

export function calculateBudgetCategorySummaries(
  categories: Budget["categories"],
  transactions: BudgetTransaction[],
): BudgetCategorySummary[] {
  const spendingByCategory = new Map<
    BudgetCategory,
    { spent: number; transactionCount: number }
  >();

  for (const transaction of transactions) {
    const category = mapPlaidCategory(transaction.category);

    if (!category) {
      continue;
    }

    const current = spendingByCategory.get(category) ?? {
      spent: 0,
      transactionCount: 0,
    };

    spendingByCategory.set(category, {
      spent: current.spent + transaction.amount,
      transactionCount: current.transactionCount + 1,
    });
  }

  return categories.map(({ category, limit }) => {
    const categoryInfo = budgetCategories.find(({ key }) => key === category);
    const spending = spendingByCategory.get(category) ?? {
      spent: 0,
      transactionCount: 0,
    };

    return {
      category,
      label: categoryInfo?.label ?? category,
      spent: spending.spent,
      limit,
      percentUsed: limit > 0 ? (spending.spent / limit) * 100 : 0,
      transactionCount: spending.transactionCount,
    };
  });
}

export function calculateBudgetOverview(
  budget: Pick<Budget, "amount">,
  transactions: BudgetTransaction[],
  asOfDate: Date,
): BudgetOverview {
  const year = asOfDate.getUTCFullYear();
  const month = asOfDate.getUTCMonth();
  const elapsedDays = asOfDate.getUTCDate();
  const monthStart = new Date(Date.UTC(year, month, 1));
  const nextMonthStart = new Date(Date.UTC(year, month + 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const currentDayEnd = new Date(Date.UTC(year, month, elapsedDays + 1));
  const spendingEnd =
    currentDayEnd < nextMonthStart ? currentDayEnd : nextMonthStart;

  const totalSpent = transactions
    .filter(
      (transaction) =>
        mapPlaidCategory(transaction.category) !== null &&
        transaction.date >= monthStart &&
        transaction.date < spendingEnd,
    )
    .reduce((total, transaction) => total + transaction.amount, 0);
  const budgetAmount = budget.amount;
  const remainingBudget = budgetAmount - totalSpent;
  const percentUsed = (totalSpent / budgetAmount) * 100;
  const dailyAverage = totalSpent / elapsedDays;
  const dailyPace = budgetAmount / daysInMonth;
  const paceDifference = dailyPace - dailyAverage;
  const daysRemaining = Math.max(0, daysInMonth - elapsedDays);
  const remainingDailyAllowance =
    daysRemaining > 0 && remainingBudget > 0
      ? remainingBudget / daysRemaining
      : 0;
  const projectedMonthEndSpend = dailyAverage * daysInMonth;

  let status: BudgetStatus = "on-track";

  if (totalSpent === 0) {
    status = "no-activity";
  } else if (totalSpent >= budgetAmount) {
    status = "over-budget";
  } else if (projectedMonthEndSpend > budgetAmount) {
    status = "watch";
  }

  return {
    budgetAmount,
    totalSpent,
    percentUsed,
    remainingBudget,
    daysInMonth,
    elapsedDays,
    daysRemaining,
    dailyAverage,
    dailyPace,
    paceDifference,
    remainingDailyAllowance,
    projectedMonthEndSpend,
    status,
  };
}
