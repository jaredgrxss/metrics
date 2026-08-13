"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import requireSession from "@/features/auth/require-session";
import { connectDB } from "@/lib/db";
import { FinancialAccountModel } from "@/lib/db/models/financial_accounts";
import { InvestmentHoldingSnapshotModel } from "@/lib/db/models/investment_holdings_snapshots";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";
import { TransactionModel } from "@/lib/db/models/transactions";
import { removePlaidItem } from "@/lib/plaid";

type DeleteFinancialAccountResult =
  | { ok: true }
  | { ok: false; message: string };

export async function deleteFinancialAccount(
  accountId: string,
): Promise<DeleteFinancialAccountResult> {
  const session = await requireSession();

  if (!mongoose.isValidObjectId(accountId)) {
    return { ok: false, message: "That account could not be found." };
  }

  try {
    await connectDB();

    const account = await FinancialAccountModel.findOne({
      _id: accountId,
      userId: session.user.id,
      isActive: true,
    }).lean();

    if (!account) {
      return { ok: false, message: "That account could not be found." };
    }

    const remainingAccounts = await FinancialAccountModel.countDocuments({
      userId: session.user.id,
      plaidItemId: account.plaidItemId,
      _id: { $ne: account._id },
      isActive: true,
    });

    if (remainingAccounts === 0) {
      const integration = await PlaidIntegrationModel.findOne({
        userId: session.user.id,
        plaidItemId: account.plaidItemId,
      }).lean();

      if (integration) {
        await removePlaidItem(integration.plaidAccessToken);

        await PlaidIntegrationModel.deleteOne({
          _id: integration._id,
          userId: session.user.id,
        });
      }
    }

    await Promise.all([
      TransactionModel.deleteMany({
        userId: session.user.id,
        financialAccountId: account._id,
      }),
      InvestmentHoldingSnapshotModel.deleteMany({
        userId: session.user.id,
        financialAccountId: account._id,
      }),
      FinancialAccountModel.deleteOne({
        _id: account._id,
        userId: session.user.id,
      }),
    ]);

    revalidatePath("/accounts");
    return { ok: true };
  } catch (error) {
    console.error("Failed to delete financial account", error);
    return {
      ok: false,
      message: "We could not remove that account. Please try again.",
    };
  }
}
