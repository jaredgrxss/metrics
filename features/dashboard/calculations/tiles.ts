import {
  isSpendingTransaction,
  sumSpending,
  type DashboardInvestmentHoldingSnapshot,
  type DashboardTransaction,
} from "./metrics";

export type DashboardTile = {
  id: string;
  title: string;
  value: string;
  meta: string;
  trend: string;
  tone: "neutral" | "green" | "amber" | "violet" | "blue";
  wide?: boolean;
};

export function calculateDashboardTiles(
  currentTransactions: DashboardTransaction[],
  baselineTransactions: DashboardTransaction[],
  investmentSnapshots: DashboardInvestmentHoldingSnapshot[],
  startDate: Date,
  endDate: Date,
): DashboardTile[] {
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
