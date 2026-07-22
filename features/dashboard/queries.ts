import "server-only";

import { connectDB } from "@/lib/db";
import { InvestmentHoldingSnapshotModel } from "@/lib/db/models/investment_holdings_snapshots";
import type { InvestmentHoldingSnapshot } from "@/lib/db/models/investment_holdings_snapshots";
import { TransactionModel } from "@/lib/db/models/transactions";
import type { Transaction } from "@/lib/db/models/transactions";
import { addUtcDays } from "@/lib/date-utils";
import type { MetricRingTone } from "@/features/dashboard/components/MetricRing";

type DashboardTransaction = Transaction & {
  _id: unknown;
};

type DashboardInvestmentHoldingSnapshot = InvestmentHoldingSnapshot & {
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
  const growthStartDate = addUtcDays(startDate, -14);

  const [transactions, investmentSnapshots] = await Promise.all([
    TransactionModel.find({
      userId,
      date: {
        $gte: baselineStartDate,
        $lt: endDate,
      },
      pending: false,
    }).lean<DashboardTransaction[]>(),
    InvestmentHoldingSnapshotModel.find({
      userId,
      snapshotDate: {
        $gte: growthStartDate,
        $lt: endDate,
      },
    }).lean<DashboardInvestmentHoldingSnapshot[]>(),
  ]);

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
      score: calculateGrowthScore(investmentSnapshots, startDate, endDate),
      tone: "violet",
    },
  };
}

export async function getDashboardSummaryInput(
  userId: string,
  startDate: Date,
  endDate: Date,
) {
  await connectDB();

  const baselineStartDate = addUtcDays(startDate, -56);
  const investmentStartDate = addUtcDays(startDate, -56);

  const [
    metrics,
    currentTransactions,
    baselineTransactions,
    investmentSnapshots,
  ] = await Promise.all([
    getUserMetricsOverview(userId, startDate, endDate),
    TransactionModel.find({
      userId,
      date: {
        $gte: startDate,
        $lt: endDate,
      },
      pending: false,
    })
      .sort({ date: -1 })
      .limit(1000)
      .lean<DashboardTransaction[]>(),
    TransactionModel.find({
      userId,
      date: {
        $gte: baselineStartDate,
        $lt: startDate,
      },
      pending: false,
    })
      .sort({ date: -1 })
      .limit(1000)
      .lean<DashboardTransaction[]>(),
    InvestmentHoldingSnapshotModel.find({
      userId,
      snapshotDate: {
        $gte: investmentStartDate,
        $lt: endDate,
      },
    })
      .sort({ snapshotDate: -1 })
      .limit(1000)
      .lean<DashboardInvestmentHoldingSnapshot[]>(),
  ]);

  const currentSpending = sumSpending(currentTransactions);
  const baselineSpending = sumSpending(baselineTransactions);
  const baselineAverageWeeklySpending = baselineSpending / 8;
  const currentSpendingByCategory = sumSpendingByCategory(currentTransactions);
  const baselineSpendingByCategory =
    sumSpendingByCategory(baselineTransactions);
  const portfolioValues = getPortfolioValuesBySnapshotDate(investmentSnapshots);

  return {
    period: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      baselineStartDate: baselineStartDate.toISOString(),
      view: "week",
      timezone: "UTC",
    },
    analysisGuidance: {
      spendingScore:
        "Higher is better. It compares selected-period spending against the user's recent baseline.",
      budgetScore:
        "Budget tracking is not configured yet. Do not critique budget adherence.",
      growthScore:
        "Higher is better. A score of 50 can mean there is not enough investment history yet.",
      transfers:
        "Large transfers may represent money movement rather than consumption. Be careful before describing them as spending.",
      tone: "Be specific, calm, and useful. Mention numbers only when they explain a pattern.",
    },
    metrics,
    aggregates: {
      currentSpending,
      baselineSpending,
      baselineAverageWeeklySpending,
      spendingVsBaselinePercent:
        baselineAverageWeeklySpending > 0
          ? (currentSpending - baselineAverageWeeklySpending) /
            baselineAverageWeeklySpending
          : null,
      currentSpendingByCategory,
      baselineSpendingByCategory,
      categoryDeltas: getCategoryDeltas(
        currentSpendingByCategory,
        baselineSpendingByCategory,
      ),
    },
    transactions: {
      currentPeriod: currentTransactions.map(formatTransactionForSummary),
      baselinePeriod: baselineTransactions.map(formatTransactionForSummary),
    },
    investments: {
      snapshotCount: portfolioValues.length,
      portfolioValuesBySnapshotDate: portfolioValues,
      portfolioChange:
        portfolioValues.length >= 2
          ? {
              startingValue: portfolioValues[0].value,
              endingValue: portfolioValues.at(-1)?.value,
              percentChange:
                portfolioValues[0].value > 0
                  ? ((portfolioValues.at(-1)?.value ?? 0) -
                      portfolioValues[0].value) /
                    portfolioValues[0].value
                  : null,
            }
          : null,
      snapshots: investmentSnapshots.map((snapshot) => ({
        snapshotDate: snapshot.snapshotDate.toISOString(),
        accountName: snapshot.accountName,
        accountType: snapshot.accountType,
        accountSubtype: snapshot.accountSubtype,
        securityName: snapshot.securityName,
        tickerSymbol: snapshot.tickerSymbol,
        securityType: snapshot.securityType,
        quantity: snapshot.quantity,
        institutionPrice: snapshot.institutionPrice,
        institutionValue: snapshot.institutionValue,
        costBasis: snapshot.costBasis,
      })),
    },
  };
}

function formatTransactionForSummary(transaction: DashboardTransaction) {
  return {
    date: transaction.date.toISOString(),
    amount: transaction.amount,
    merchantName: transaction.merchantName,
    category: transaction.category,
    plaidAccountId: transaction.plaidAccountId,
  };
}

function sumSpending(transactions: DashboardTransaction[]) {
  return transactions
    .filter(isSpendingTransaction)
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function sumSpendingByCategory(transactions: DashboardTransaction[]) {
  return transactions
    .filter(isSpendingTransaction)
    .reduce<Record<string, number>>((totals, transaction) => {
      const category = transaction.category ?? "UNCATEGORIZED";
      totals[category] = (totals[category] ?? 0) + transaction.amount;

      return totals;
    }, {});
}

function getCategoryDeltas(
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

function getPortfolioValuesBySnapshotDate(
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

function calculateBudgetScore() {
  return null;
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

export async function getDashboardTiles(
  userId: string,
  startDate: Date,
  endDate: Date,
) {}
