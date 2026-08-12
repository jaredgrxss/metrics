import "server-only";

import {
  formatTransactionForSummary,
  getCategoryDeltas,
  getPortfolioValuesBySnapshotDate,
  getUserMetricsFromData,
  isSpendingTransaction,
  sumSpending,
  sumSpendingByCategory,
  type DashboardInvestmentHoldingSnapshot,
  type DashboardTransaction,
  type DashboardBudget,
  type UserMetricsOverview,
} from "@/features/dashboard/calculations/metrics";
import {
  calculateDashboardTiles,
  type DashboardTile,
} from "@/features/dashboard/calculations/tiles";
import {
  calculateRecurringTransactions,
  type RecurringTransactionTileData,
} from "@/features/dashboard/calculations/recurring";
import { getDashboardBudgetContext } from "@/features/budgets/queries";
import { connectDB } from "@/lib/db";
import { InvestmentHoldingSnapshotModel } from "@/lib/db/models/investment_holdings_snapshots";
import { TransactionModel } from "@/lib/db/models/transactions";
import { BudgetModel } from "@/lib/db/models/budgets";
import { addUtcDays } from "@/lib/date-utils";

export async function getUserMetricsOverview(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<UserMetricsOverview> {
  await connectDB();

  const baselineStartDate = addUtcDays(startDate, -56);

  const [budget, transactions, investmentSnapshots] = await Promise.all([
    BudgetModel.findOne({
      userId,
      active: true,
    }).lean<DashboardBudget>(),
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
        $gte: startDate,
        $lt: endDate,
      },
    }).lean<DashboardInvestmentHoldingSnapshot[]>(),
  ]);

  return getUserMetricsFromData(
    budget,
    transactions,
    investmentSnapshots,
    startDate,
    endDate,
  );
}

export async function getDashboardSummaryInput(
  userId: string,
  startDate: Date,
  endDate: Date,
) {
  await connectDB();

  const baselineStartDate = addUtcDays(startDate, -56);

  const [
    metrics,
    currentTransactions,
    baselineTransactions,
    investmentSnapshots,
    budgetContext,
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
        $gte: startDate,
        $lt: endDate,
      },
    })
      .sort({ snapshotDate: -1 })
      .limit(1000)
      .lean<DashboardInvestmentHoldingSnapshot[]>(),
    getDashboardBudgetContext(userId, startDate, endDate),
  ]);

  const currentSpending = sumSpending(currentTransactions);
  const baselineSpending = sumSpending(baselineTransactions);
  const baselineAverageWeeklySpending = baselineSpending / 8;
  const currentSpendingByCategory = sumSpendingByCategory(currentTransactions);
  const baselineSpendingByCategory =
    sumSpendingByCategory(baselineTransactions);
  const portfolioValues = getPortfolioValuesBySnapshotDate(investmentSnapshots);
  const currentSpendingTransactions = currentTransactions.filter(
    isSpendingTransaction,
  );
  const baselineSpendingTransactions = baselineTransactions.filter(
    isSpendingTransaction,
  );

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
      budgetScore: budgetContext.configured
        ? "Budget values are month-to-date for the month containing the selected period. Mention budget context only when it creates a useful insight, and do not list every category."
        : "Budget tracking is not configured. Do not critique budget adherence.",
      growthScore:
        "Higher is better. A score of 50 can mean there is not enough investment history yet.",
      transfers:
        "Large transfers may represent money movement rather than consumption. Be careful before describing them as spending.",
      tone: "Be specific, calm, and useful. Mention numbers only when they explain a pattern.",
    },
    metrics,
    budget: budgetContext,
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
      currentPeriod: currentSpendingTransactions.map(
        formatTransactionForSummary,
      ),
      baselinePeriod: baselineSpendingTransactions.map(
        formatTransactionForSummary,
      ),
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

export async function getDashboardTiles(
  userId: string,
  startDate: Date,
  endDate: Date,
): Promise<DashboardTile[]> {
  await connectDB();

  const baselineStartDate = addUtcDays(startDate, -56);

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
        $gte: startDate,
        $lt: endDate,
      },
    }).lean<DashboardInvestmentHoldingSnapshot[]>(),
  ]);

  const currentTransactions = transactions.filter(
    (transaction) =>
      transaction.date >= startDate && transaction.date < endDate,
  );
  const baselineTransactions = transactions.filter(
    (transaction) =>
      transaction.date >= baselineStartDate && transaction.date < startDate,
  );

  return calculateDashboardTiles(
    currentTransactions,
    baselineTransactions,
    investmentSnapshots,
    startDate,
    endDate,
  );
}

export async function getRecurringTransactionsTile(
  userId: string,
  asOfDate: Date,
): Promise<RecurringTransactionTileData> {
  await connectDB();
  // lookback 6 months for recurring transactions
  const baselineStartDate = addUtcDays(asOfDate, -180);
  const transactions = await TransactionModel.find({
    userId,
    date: {
      $gte: baselineStartDate,
      $lt: asOfDate,
    },
    pending: false,
  }).lean<DashboardTransaction[]>();

  return calculateRecurringTransactions(transactions);
}
