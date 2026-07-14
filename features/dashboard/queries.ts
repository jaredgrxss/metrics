import "server-only";

import { connectDB } from "@/lib/db";
import { TransactionModel } from "@/lib/db/models/transactions";
import type { Transaction } from "@/lib/db/models/transactions";
import { addUtcDays } from "@/lib/date-utils";
import type { MetricRingTone } from "@/features/dashboard/components/MetricRing";

type DashboardTransaction = Transaction & {
  _id: unknown;
};

type DashboardMetric = {
  label: string;
  score: number | null;
  tone: MetricRingTone;
};

type UserMetricsOverview = {
  spending: DashboardMetric;
  budget: DashboardMetric;
  growth: DashboardMetric;
};

// essentially excluding checking accounts right now since they are
// harder to reason about initially for the metrics
function isSpendingTransaction(transaction: DashboardTransaction) {
  return transaction.amount > 0 && transaction.category !== "TRANSFER_OUT";
}

export async function getUserMetricsOverview(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<UserMetricsOverview> {
  await connectDB();

  const baselineStartDate = addUtcDays(startDate, -56);

  const transactions = await TransactionModel.find({
    userId,
    date: {
      $gte: baselineStartDate,
      $lt: endDate,
    },
    pending: false,
  }).lean<DashboardTransaction[]>();

  return {
    spending: {
      label: "Spending",
      score: calculateSpendingScore(transactions, startDate, endDate),
      tone: "emerald",
    },
    budget: {
      label: "Budget",
      score: calculateBudgetScore(),
      tone: "sky",
    },
    growth: {
      label: "Growth",
      score: calculateGrowthScore(),
      tone: "violet",
    },
  };
}

function calculateSpendingScore(
  transactions: DashboardTransaction[],
  startDate: Date,
  endDate: Date,
) {
  const baselineStartDate = addUtcDays(startDate, -56);

  const currentWeekSpending = transactions
    .filter((transaction) => {
      return (
        isSpendingTransaction(transaction) &&
        transaction.date >= startDate &&
        transaction.date < endDate
      );
    })
    .reduce((total, transaction) => total + transaction.amount, 0);

  const baselineSpending = transactions
    .filter((transaction) => {
      return (
        isSpendingTransaction(transaction) &&
        transaction.date >= baselineStartDate &&
        transaction.date < startDate
      );
    })
    .reduce((total, transaction) => total + transaction.amount, 0);

  const averageWeeklySpending = baselineSpending / 8;

  if (averageWeeklySpending <= 0) {
    return 50;
  }

  const spendingRatio = currentWeekSpending / averageWeeklySpending;
  console.log(averageWeeklySpending, spendingRatio);
  const score = 100 / (1 + Math.exp(6 * (spendingRatio - 1.15)));

  return Math.round(Math.min(100, Math.max(0, score)));
}

function calculateBudgetScore() {
  return null;
}

function calculateGrowthScore() {
  return null;
}
