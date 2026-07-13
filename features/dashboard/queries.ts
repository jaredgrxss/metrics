import "server-only";

import { connectDB } from "@/lib/db";
import { TransactionModel } from "@/lib/db/models/transactions";

export async function getUserMetricsOverview(
  user_id: string,
  startDate: Date,
  endDate: Date,
) {
  try {
    await connectDB();
  } catch (error) {
    return {
      ok: false,
      message: "Failed to retreive user metrics",
      error,
      spending: {
        label: "Spending",
      },
      flow: {
        label: "Flow",
      },
      growth: {
        label: "Growth",
      },
    };
  }
}
