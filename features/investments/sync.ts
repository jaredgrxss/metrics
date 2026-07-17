import "server-only";

import { connectDB } from "@/lib/db";
import { InvestmentHoldingSnapshotModel } from "@/lib/db/models/investment_holdings_snapshots";
import { FinancialAccountModel } from "@/lib/db/models/financial_accounts";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";
import { startOfUtcDay } from "@/lib/date-utils";
import { fetchInvestmentHoldings } from "@/lib/plaid";

export default async function syncPlaidInvestmentHoldings(plaidItemId: string) {
  await connectDB();

  const integration = await PlaidIntegrationModel.findOne({ plaidItemId });

  if (!integration) {
    throw new Error(`Plaid integration not found for item ${plaidItemId}`);
  }

  const financialAccounts = await FinancialAccountModel.find({
    userId: integration.userId,
    plaidIntegrationId: integration._id,
  });

  const { accounts, holdings, securities } = await fetchInvestmentHoldings({
    accessToken: integration.plaidAccessToken,
  });

  const financialAccountByPlaidId = new Map(
    financialAccounts.map((account) => [account.plaidAccountId, account]),
  );
  const plaidAccountById = new Map(
    accounts.map((account) => [account.account_id, account]),
  );
  const securityById = new Map(
    securities.map((security) => [security.security_id, security]),
  );
  const snapshotDate = startOfUtcDay(new Date());

  if (holdings.length > 0) {
    await InvestmentHoldingSnapshotModel.bulkWrite(
      holdings.map((holding) => {
        const financialAccount = financialAccountByPlaidId.get(
          holding.account_id,
        );
        const plaidAccount = plaidAccountById.get(holding.account_id);
        const security = securityById.get(holding.security_id);

        if (!financialAccount) {
          throw new Error(
            `Financial account not found for Plaid account ${holding.account_id}`,
          );
        }

        return {
          updateOne: {
            filter: {
              userId: integration.userId,
              plaidAccountId: holding.account_id,
              plaidSecurityId: holding.security_id,
              snapshotDate,
            },
            update: {
              $set: {
                userId: integration.userId,
                financialAccountId: financialAccount._id,
                plaidIntegrationId: integration._id,
                plaidItemId,
                plaidAccountId: holding.account_id,
                accountName: financialAccount.name ?? plaidAccount?.name,
                accountType: financialAccount.type ?? plaidAccount?.type,
                accountSubtype:
                  financialAccount.subtype ??
                  plaidAccount?.subtype ??
                  undefined,
                plaidSecurityId: holding.security_id,
                securityName: security?.name ?? undefined,
                tickerSymbol: security?.ticker_symbol ?? undefined,
                securityType: security?.type ?? undefined,
                snapshotDate,
                quantity: holding.quantity,
                institutionPrice: holding.institution_price,
                institutionPriceAsOf: holding.institution_price_as_of
                  ? new Date(`${holding.institution_price_as_of}T00:00:00.000Z`)
                  : undefined,
                institutionValue: holding.institution_value,
                costBasis: holding.cost_basis ?? undefined,
                isoCurrencyCode:
                  holding.iso_currency_code ??
                  security?.iso_currency_code ??
                  undefined,
              },
            },
            upsert: true,
          },
        };
      }),
    );
  }

  integration.lastSyncedAt = new Date();
  await integration.save();

  return {
    holdings: holdings.length,
    snapshotDate,
  };
}
