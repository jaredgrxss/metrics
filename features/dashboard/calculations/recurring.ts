import type { DashboardTransaction } from "./metrics";

export type RecurringTransactionCandidate = {
  merchantName: string;
  amount: number;
  nextExpectedDate: Date;
};

export function calculateRecurringTransactions(
  transactions: DashboardTransaction[],
  asOfDate: Date,
): RecurringTransactionCandidate[] {
  void transactions;

  return [];
}
