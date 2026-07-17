"use server";

import { exchangePublicToken, fetchAccounts } from "@/lib/plaid";
import { getAuth } from "@/lib/auth";
import { headers } from "next/headers";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";
import { FinancialAccountModel } from "@/lib/db/models/financial_accounts";
import { connectDB } from "@/lib/db";
import syncPlaidTransactions from "@/features/transactions/sync";
import syncPlaidInvestmentHoldings from "@/features/investments/sync";
import { Products } from "plaid";

export async function saveIntegration(publicToken: string) {
  try {
    const auth = await getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return {
        ok: false,
        message: "You must be signed in to connect an account",
      };
    }

    await connectDB();

    const { access_token, item_id } = await exchangePublicToken(publicToken);
    const { accounts, item } = await fetchAccounts(access_token);
    const products = item.products ?? [];

    const integration = await PlaidIntegrationModel.findOneAndUpdate(
      {
        userId: session.user.id,
        plaidItemId: item_id,
      },
      {
        $set: {
          userId: session.user.id,
          status: "connected",
          plaidAccessToken: access_token,
          plaidItemId: item_id,
          institutionId: item.institution_id ?? undefined,
          products,
        },
        $setOnInsert: {
          connectedAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
      },
    );

    await Promise.all(
      accounts.map((account) =>
        FinancialAccountModel.findOneAndUpdate(
          {
            userId: session.user.id,
            plaidAccountId: account.account_id,
          },
          {
            $set: {
              userId: session.user.id,
              plaidIntegrationId: integration._id,
              plaidItemId: item_id,
              plaidAccountId: account.account_id,
              name: account.name,
              officialName: account.official_name ?? undefined,
              type: account.type,
              subtype: account.subtype ?? undefined,
              mask: account.mask ?? undefined,
              currentBalance: account.balances.current ?? undefined,
              availableBalance: account.balances.available ?? undefined,
              isoCurrencyCode: account.balances.iso_currency_code ?? undefined,
              isActive: true,
            },
          },
          {
            upsert: true,
          },
        ),
      ),
    );

    // temporarily do syncing syncrhonously, will move to a async model later
    try {
      if (products.includes(Products.Transactions)) {
        await syncPlaidTransactions(item_id);
      }

      if (products.includes(Products.Investments)) {
        await syncPlaidInvestmentHoldings(item_id);
      }
    } catch (error) {
      console.error("An error occurred while syncing Plaid data.", error);
    }

    return { ok: true, message: "Integration saved successfully" };
  } catch (error) {
    console.warn(error);
    return {
      ok: false,
      message: "Failed to save account integration",
    };
  }
}
