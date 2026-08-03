import "server-only";

import { InvestmentHoldingSnapshotModel } from "@/lib/db/models/investment_holdings_snapshots";
import { connectDB } from "@/lib/db";

export async function fetchInvestmentData(userId: string): Promise<number[]> {
  await connectDB();

  const portfolioValues = await InvestmentHoldingSnapshotModel.aggregate<{
    _id: Date;
    value: number;
  }>([
    {
      $match: { userId },
    },
    {
      $group: {
        _id: "$snapshotDate",
        value: { $sum: "$institutionValue" },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  return portfolioValues.map(({ value }) => value);
}
