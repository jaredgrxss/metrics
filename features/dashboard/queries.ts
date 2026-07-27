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

type DashboardTile = {
  id: string;
  title: string;
  value: string;
  meta: string;
  trend: string;
  tone: "neutral" | "green" | "amber" | "violet" | "blue";
  wide?: boolean;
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
): Promise<DashboardTile[]> {
  await connectDB();

  const baselineStartDate = addUtcDays(startDate, -56);
  const investmentStartDate = addUtcDays(startDate, -14);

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
        $gte: investmentStartDate,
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

  return [
    calcWeeklySpend(currentTransactions, baselineTransactions),
    calcLargestCategory(currentTransactions),
    calcTopMerchant(currentTransactions),
    calcTransactionCount(currentTransactions, baselineTransactions),
    calcPortfolioChange(investmentSnapshots, startDate, endDate),
  ];
}

function calcWeeklySpend(
  currentTransactions: DashboardTransaction[],
  baselineTransactions: DashboardTransaction[],
): DashboardTile {
  const weeklySpend = sumSpending(currentTransactions);
  const baselineAverage = sumSpending(baselineTransactions) / 8;
  const difference = weeklySpend - baselineAverage;
  const percentDifference =
    baselineAverage > 0 ? difference / baselineAverage : null;

  return {
    id: "weekly-spend",
    title: "Weekly spend",
    value: formatCurrency(weeklySpend),
    meta:
      baselineAverage > 0
        ? `${formatCurrency(Math.abs(difference))} ${difference <= 0 ? "below" : "above"} your weekly average`
        : "No baseline average yet",
    trend:
      percentDifference === null
        ? "New"
        : `${difference <= 0 ? "↓" : "↑"} ${formatPercent(Math.abs(percentDifference))}`,
    tone: difference <= 0 ? "green" : "amber",
  };
}

function calcLargestCategory(
  currentTransactions: DashboardTransaction[],
): DashboardTile {
  const spendingTransactions = currentTransactions.filter(
    isSpendingTransaction,
  );
  const totalSpending = sumSpending(currentTransactions);
  const categories = new Map<string, { amount: number; count: number }>();

  for (const transaction of spendingTransactions) {
    const category = transaction.category ?? "UNCATEGORIZED";
    const current = categories.get(category) ?? { amount: 0, count: 0 };

    categories.set(category, {
      amount: current.amount + transaction.amount,
      count: current.count + 1,
    });
  }

  const topCategory = Array.from(categories.entries()).sort(
    (first, second) => second[1].amount - first[1].amount,
  )[0];

  if (!topCategory) {
    return {
      id: "largest-category",
      title: "Top category",
      value: "--",
      meta: "No spending this week",
      trend: "0 transactions",
      tone: "neutral",
    };
  }

  const [category, stats] = topCategory;

  return {
    id: "largest-category",
    title: "Top category",
    value: formatCurrency(stats.amount),
    meta:
      totalSpending > 0
        ? `${formatCategory(category)} · ${formatPercent(stats.amount / totalSpending)} of spending`
        : formatCategory(category),
    trend: `${stats.count} ${stats.count === 1 ? "transaction" : "transactions"}`,
    tone: "neutral",
  };
}

function calcTopMerchant(
  currentTransactions: DashboardTransaction[],
): DashboardTile {
  const merchants = new Map<string, { amount: number; count: number }>();

  for (const transaction of currentTransactions.filter(isSpendingTransaction)) {
    if (!transaction.merchantName) {
      continue;
    }

    const current = merchants.get(transaction.merchantName) ?? {
      amount: 0,
      count: 0,
    };

    merchants.set(transaction.merchantName, {
      amount: current.amount + transaction.amount,
      count: current.count + 1,
    });
  }

  const topMerchant = Array.from(merchants.entries()).sort(
    (first, second) => second[1].amount - first[1].amount,
  )[0];

  if (!topMerchant) {
    return {
      id: "top-merchant",
      title: "Top merchant",
      value: "--",
      meta: "No merchant data this week",
      trend: "0 transactions",
      tone: "neutral",
    };
  }

  const [merchantName, stats] = topMerchant;

  return {
    id: "top-merchant",
    title: "Top merchant",
    value: formatCurrency(stats.amount),
    meta: `${merchantName} was your largest merchant`,
    trend: `${stats.count} ${stats.count === 1 ? "charge" : "charges"}`,
    tone: "blue",
  };
}

function calcTransactionCount(
  currentTransactions: DashboardTransaction[],
  baselineTransactions: DashboardTransaction[],
): DashboardTile {
  const currentCount = currentTransactions.filter(isSpendingTransaction).length;
  const baselineAverageCount =
    baselineTransactions.filter(isSpendingTransaction).length / 8;
  const difference = currentCount - baselineAverageCount;

  return {
    id: "transaction-count",
    title: "Transactions",
    value: currentCount.toString(),
    meta: "Settled spending transactions this week",
    trend:
      baselineAverageCount > 0
        ? `${difference >= 0 ? "+" : "-"}${Math.round(Math.abs(difference))} vs avg`
        : "New",
    tone: "neutral",
  };
}

function calcPortfolioChange(
  snapshots: DashboardInvestmentHoldingSnapshot[],
  startDate: Date,
  endDate: Date,
): DashboardTile {
  const valuesByDateAndAccount = getPortfolioValuesByDateAndAccount(snapshots);

  if (valuesByDateAndAccount.length < 2) {
    return {
      id: "portfolio-change",
      title: "Portfolio change",
      value: "--",
      meta: "Needs more investment history",
      trend: "More snapshots needed",
      tone: "violet",
      wide: true,
    };
  }

  const startingSnapshot =
    valuesByDateAndAccount
      .filter((snapshot) => snapshot.snapshotDate <= startDate)
      .at(-1) ?? valuesByDateAndAccount[0];
  const endingSnapshot = valuesByDateAndAccount
    .filter((snapshot) => snapshot.snapshotDate < endDate)
    .at(-1);

  if (!endingSnapshot || startingSnapshot === endingSnapshot) {
    return {
      id: "portfolio-change",
      title: "Portfolio change",
      value: "--",
      meta: "Needs more investment history",
      trend: "More snapshots needed",
      tone: "violet",
      wide: true,
    };
  }

  const startingValue = sumAccountValues(startingSnapshot.accountValues);
  const endingValue = sumAccountValues(endingSnapshot.accountValues);
  const change = endingValue - startingValue;
  const percentChange = startingValue > 0 ? change / startingValue : null;
  const accountDriver = getLargestAccountDriver(
    startingSnapshot.accountValues,
    endingSnapshot.accountValues,
  );

  return {
    id: "portfolio-change",
    title: "Portfolio change",
    value: formatSignedCurrency(change),
    meta:
      percentChange !== null
        ? `${formatSignedPercent(percentChange)} over selected week`
        : "Latest holdings snapshots",
    trend: accountDriver
      ? `${accountDriver.accountName} drove ${formatSignedCurrency(accountDriver.change)}`
      : "No account movement",
    tone: change >= 0 ? "green" : "amber",
    wide: true,
  };
}

function getPortfolioValuesByDateAndAccount(
  snapshots: DashboardInvestmentHoldingSnapshot[],
) {
  const valuesByDate = new Map<
    string,
    Map<string, { accountName: string; value: number }>
  >();

  for (const snapshot of snapshots) {
    const snapshotDate = snapshot.snapshotDate.toISOString();
    const accountKey = snapshot.financialAccountId.toString();
    const accounts =
      valuesByDate.get(snapshotDate) ??
      new Map<string, { accountName: string; value: number }>();
    const current = accounts.get(accountKey) ?? {
      accountName: snapshot.accountName,
      value: 0,
    };

    accounts.set(accountKey, {
      accountName: snapshot.accountName,
      value: current.value + snapshot.institutionValue,
    });
    valuesByDate.set(snapshotDate, accounts);
  }

  return Array.from(valuesByDate.entries())
    .map(([snapshotDate, accountValues]) => ({
      snapshotDate: new Date(snapshotDate),
      accountValues,
    }))
    .sort(
      (first, second) =>
        first.snapshotDate.getTime() - second.snapshotDate.getTime(),
    );
}

function sumAccountValues(
  accountValues: Map<string, { accountName: string; value: number }>,
) {
  return Array.from(accountValues.values()).reduce(
    (total, account) => total + account.value,
    0,
  );
}

function getLargestAccountDriver(
  startingAccounts: Map<string, { accountName: string; value: number }>,
  endingAccounts: Map<string, { accountName: string; value: number }>,
) {
  const accountKeys = new Set([
    ...startingAccounts.keys(),
    ...endingAccounts.keys(),
  ]);

  return Array.from(accountKeys)
    .map((accountKey) => {
      const startingAccount = startingAccounts.get(accountKey);
      const endingAccount = endingAccounts.get(accountKey);

      return {
        accountName:
          endingAccount?.accountName ??
          startingAccount?.accountName ??
          "Account",
        change: (endingAccount?.value ?? 0) - (startingAccount?.value ?? 0),
      };
    })
    .sort(
      (first, second) => Math.abs(second.change) - Math.abs(first.change),
    )[0];
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

function formatSignedCurrency(amount: number) {
  const formatted = formatCurrency(Math.abs(amount));
  return `${amount >= 0 ? "+" : "-"}${formatted}`;
}

function formatPercent(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatSignedPercent(value: number) {
  return `${value >= 0 ? "+" : "-"}${formatPercent(Math.abs(value))}`;
}

function formatCategory(category: string) {
  return category
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
