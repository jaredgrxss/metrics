import "server-only";

import { connectDB } from "@/lib/db";
import { FinancialAccountModel } from "@/lib/db/models/financial_accounts";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";
import { TransactionModel } from "@/lib/db/models/transactions";
import { fetchTransactions } from "@/lib/plaid";

export default async function syncPlaidTransactions(plaidItemId: string) {
  await connectDB();

  const integration = await PlaidIntegrationModel.findOne({ plaidItemId });

  if (!integration) {
    throw new Error(`Plaid integration not found for item ${plaidItemId}`);
  }

  const accounts = await FinancialAccountModel.find({
    userId: integration.userId,
    plaidIntegrationId: integration._id,
  });

  const accountByPlaidId = new Map(
    accounts.map((account) => [account.plaidAccountId, account]),
  );

  let cursor = integration.transactionsCursor;
  let nextCursor = cursor;
  let hasMore = true;
  let addedCount = 0;
  let modifiedCount = 0;
  let removedCount = 0;

  while (hasMore) {
    const response = await fetchTransactions({
      accessToken: integration.plaidAccessToken,
      cursor,
    });

    const transactionUpdates = [...response.added, ...response.modified];

    if (transactionUpdates.length > 0) {
      await TransactionModel.bulkWrite(
        transactionUpdates.map((transaction) => {
          const account = accountByPlaidId.get(transaction.account_id);

          if (!account) {
            throw new Error(
              `Financial account not found for Plaid account ${transaction.account_id}`,
            );
          }

          return {
            updateOne: {
              filter: {
                userId: integration.userId,
                plaidTransactionId: transaction.transaction_id,
              },
              update: {
                $set: {
                  userId: integration.userId,
                  financialAccountId: account._id,
                  plaidIntegrationId: integration._id,
                  plaidAccountId: transaction.account_id,
                  plaidTransactionId: transaction.transaction_id,
                  merchantName: transaction.merchant_name ?? undefined,
                  amount: transaction.amount,
                  date: new Date(`${transaction.date}T00:00:00.000Z`),
                  pending: transaction.pending,
                  category:
                    transaction.personal_finance_category?.primary ?? undefined,
                  isoCurrencyCode: transaction.iso_currency_code ?? undefined,
                },
              },
              upsert: true,
            },
          };
        }),
      );
    }

    if (response.removed.length > 0) {
      await TransactionModel.deleteMany({
        userId: integration.userId,
        plaidIntegrationId: integration._id,
        plaidTransactionId: {
          $in: response.removed.map(
            (transaction) => transaction.transaction_id,
          ),
        },
      });
    }

    addedCount += response.added.length;
    modifiedCount += response.modified.length;
    removedCount += response.removed.length;
    nextCursor = response.next_cursor || nextCursor;
    cursor = response.next_cursor || cursor;
    hasMore = response.has_more;
  }

  integration.transactionsCursor = nextCursor;
  integration.lastSyncedAt = new Date();
  await integration.save();

  return {
    added: addedCount,
    modified: modifiedCount,
    removed: removedCount,
    cursor: integration.transactionsCursor,
  };
}
