import { isSpendingTransaction } from "./metrics";
import type { Transaction } from "@/lib/db/models/transactions";
import { addMonths } from "date-fns";
import { formatUtcMonthDay, startOfUtcDay } from "@/lib/date-utils";

export type RecurringTransactionPreview = {
  merchantName: string;
  amount: string;
  dateLabel: string;
};

export type RecurringTransactionTileData = {
  total: string;
  meta: string;
  transactions: RecurringTransactionPreview[];
};

export function calculateRecurringTransactions(
  transactions: Transaction[],
): RecurringTransactionTileData {
  const merchantGroups = new Map<string, Transaction[]>();

  for (const transaction of transactions) {
    if (!isSpendingTransaction(transaction) || !transaction.merchantName) {
      continue;
    }

    const merchant = transaction.merchantName.toLowerCase().trim();
    const amount = transaction.amount.toFixed(2);
    const key = `${merchant}:${amount}`;

    merchantGroups.set(key, [...(merchantGroups.get(key) ?? []), transaction]);
  }

  const recurring: Array<
    RecurringTransactionPreview & { nextExpectedDate: Date; rawAmount: number }
  > = [];

  for (const group of merchantGroups.values()) {
    if (group.length < 3) {
      continue;
    }

    const sorted = group.sort((a, b) => a.date.getTime() - b.date.getTime());

    const monthlyGaps = [];

    for (let index = 1; index < sorted.length; index++) {
      const gap = daysBetween(sorted[index - 1].date, sorted[index].date);

      monthlyGaps.push(gap);
    }

    const looksMonthly = monthlyGaps.every((gap) => gap >= 27 && gap <= 35);

    if (!looksMonthly) {
      continue;
    }

    const lastTransaction = sorted.at(-1)!;
    const daysSinceLastCharge = daysBetween(lastTransaction.date, new Date());

    if (daysSinceLastCharge > 45) {
      continue;
    }

    const nextExpectedDate = addMonths(lastTransaction.date, 1);

    recurring.push({
      merchantName: lastTransaction.merchantName!,
      amount: formatCurrency(lastTransaction.amount),
      rawAmount: lastTransaction.amount,
      nextExpectedDate,
      dateLabel: formatUtcMonthDay(nextExpectedDate),
    });
  }

  const upcomingRecurring = recurring
    .filter((transaction) => transaction.nextExpectedDate >= new Date())
    .sort(
      (a, b) => a.nextExpectedDate.getTime() - b.nextExpectedDate.getTime(),
    );
  const total = upcomingRecurring.reduce(
    (sum, transaction) => sum + transaction.rawAmount,
    0,
  );

  return {
    total: formatCurrency(total),
    meta:
      upcomingRecurring.length > 0
        ? "Closest expected repeat charges"
        : "No recurring charges detected",
    transactions: upcomingRecurring.slice(0, 4).map((transaction) => ({
      dateLabel: transaction.dateLabel,
      merchantName: transaction.merchantName,
      amount: transaction.amount,
    })),
  };
}

function daysBetween(first: Date, second: Date) {
  const msPerDay = 1000 * 60 * 60 * 24;

  return Math.round(
    (startOfUtcDay(second).getTime() - startOfUtcDay(first).getTime()) /
      msPerDay,
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}
