import type { MetricRingTone } from "@/features/dashboard/components/metric-ring";
import type { InvestmentHoldingSnapshot } from "@/lib/db/models/investment_holdings_snapshots";
import type { Transaction } from "@/lib/db/models/transactions";
import { addUtcDays } from "@/lib/date-utils";
import type { Budget } from "@/lib/db/models/budgets";

export type DashboardTransaction = Transaction & {
  _id: unknown;
};

export type DashboardBudget = Budget & {
  _id: unknown;
};

export type DashboardInvestmentHoldingSnapshot = InvestmentHoldingSnapshot & {
  _id: unknown;
};

type DashboardMetric = {
  label: string;
  score: number | null;
  tone: MetricRingTone;
};

export type UserMetricsOverview = {
  spending: DashboardMetric;
  budget: DashboardMetric;
  growth: DashboardMetric;
};

// Exclude account transfers from consumption-style spending calculations.
export function isSpendingTransaction(transaction: DashboardTransaction) {
  return transaction.amount > 0 && transaction.category !== "TRANSFER_OUT";
}

export function getUserMetricsFromData(
  budget: DashboardBudget | null,
  transactions: DashboardTransaction[],
  investmentSnapshots: DashboardInvestmentHoldingSnapshot[],
  startDate: Date,
  endDate: Date,
): UserMetricsOverview {
  return {
    spending: {
      label: "Spending",
      score: calculateSpendingScore(transactions, startDate, endDate),
      tone: "emerald",
    },
    budget: {
      label: "Budget",
      score: calculateBudgetScore(budget, transactions, startDate, endDate),
      tone: "sky",
    },
    growth: {
      label: "Growth",
      score: calculateGrowthScore(investmentSnapshots, startDate, endDate),
      tone: "violet",
    },
  };
}

export function formatTransactionForSummary(transaction: DashboardTransaction) {
  return {
    date: transaction.date.toISOString(),
    amount: transaction.amount,
    merchantName: transaction.merchantName,
    category: transaction.category,
    plaidAccountId: transaction.plaidAccountId,
  };
}

export function sumSpending(transactions: DashboardTransaction[]) {
  return transactions
    .filter(isSpendingTransaction)
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function sumSpendingByCategory(transactions: DashboardTransaction[]) {
  return transactions
    .filter(isSpendingTransaction)
    .reduce<Record<string, number>>((totals, transaction) => {
      const category = transaction.category ?? "UNCATEGORIZED";
      totals[category] = (totals[category] ?? 0) + transaction.amount;

      return totals;
    }, {});
}

export function getCategoryDeltas(
  currentByCategory: Record<string, number>,
  baselineByCategory: Record<string, number>,
) {
  const categories = new Set([
    ...Object.keys(currentByCategory),
    ...Object.keys(baselineByCategory),
  ]);

  return Array.from(categories)
    .map((category) => {
      const current = currentByCategory[category] ?? 0;
      const baselineWeeklyAverage = (baselineByCategory[category] ?? 0) / 8;

      return {
        category,
        current,
        baselineWeeklyAverage,
        difference: current - baselineWeeklyAverage,
        percentChange:
          baselineWeeklyAverage > 0
            ? (current - baselineWeeklyAverage) / baselineWeeklyAverage
            : null,
      };
    })
    .sort(
      (first, second) =>
        Math.abs(second.difference) - Math.abs(first.difference),
    );
}

export function getPortfolioValuesBySnapshotDate(
  snapshots: DashboardInvestmentHoldingSnapshot[],
) {
  const valuesByDate = new Map<string, number>();

  for (const snapshot of snapshots) {
    const date = snapshot.snapshotDate.toISOString();
    valuesByDate.set(
      date,
      (valuesByDate.get(date) ?? 0) + snapshot.institutionValue,
    );
  }

  return Array.from(valuesByDate.entries())
    .map(([snapshotDate, value]) => ({ snapshotDate, value }))
    .sort(
      (first, second) =>
        new Date(first.snapshotDate).getTime() -
        new Date(second.snapshotDate).getTime(),
    );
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
  const score = 100 / (1 + Math.exp(6 * (spendingRatio - 1.15)));

  return Math.round(Math.min(100, Math.max(0, score)));
}

function calculateBudgetScore(
  budget: DashboardBudget | null,
  transactions: DashboardTransaction[],
  startDate: Date,
  endDate: Date,
) {
  if (!budget || budget.amount <= 0) {
    return null;
  }

  const monthStart = new Date(
    Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), 1),
  );
  const nextMonthStart = new Date(
    Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + 1, 1),
  );
  const periodEnd = endDate < nextMonthStart ? endDate : nextMonthStart;

  const monthlySpending = transactions
    .filter(
      (transaction) =>
        isSpendingTransaction(transaction) &&
        transaction.date >= monthStart &&
        transaction.date < periodEnd,
    )
    .reduce((total, transaction) => total + transaction.amount, 0);

  const percentageUsed = (monthlySpending / budget.amount) * 100;

  return Math.round(Math.min(100, Math.max(0, percentageUsed)));
}

function calculateGrowthScore(
  snapshots: DashboardInvestmentHoldingSnapshot[],
  startDate: Date,
  endDate: Date,
) {
  const portfolioValuesByDate = new Map<string, number>();

  for (const snapshot of snapshots) {
    const snapshotDate = snapshot.snapshotDate.toISOString();
    const currentValue = portfolioValuesByDate.get(snapshotDate) ?? 0;

    portfolioValuesByDate.set(
      snapshotDate,
      currentValue + snapshot.institutionValue,
    );
  }

  const datedPortfolioValues = Array.from(portfolioValuesByDate.entries())
    .map(([snapshotDate, value]) => ({
      snapshotDate: new Date(snapshotDate),
      value,
    }))
    .sort(
      (first, second) =>
        first.snapshotDate.getTime() - second.snapshotDate.getTime(),
    );

  if (datedPortfolioValues.length < 2) {
    return 50;
  }

  const startingPortfolio =
    datedPortfolioValues
      .filter((portfolio) => portfolio.snapshotDate <= startDate)
      .at(-1) ?? datedPortfolioValues[0];
  const endingPortfolio = datedPortfolioValues
    .filter((portfolio) => portfolio.snapshotDate < endDate)
    .at(-1);

  if (!endingPortfolio || startingPortfolio === endingPortfolio) {
    return 50;
  }

  if (startingPortfolio.value <= 0) {
    return 50;
  }

  const growthRate =
    (endingPortfolio.value - startingPortfolio.value) / startingPortfolio.value;
  const score = 50 + 50 * Math.tanh(growthRate / 0.03);

  return Math.round(Math.min(100, Math.max(0, score)));
}
