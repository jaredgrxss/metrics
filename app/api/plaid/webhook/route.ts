import syncPlaidInvestmentHoldings from "@/features/investments/sync";
import syncPlaidTransactions from "@/features/transactions/sync";

type PlaidWebhookPayload = {
  webhook_type?: string;
  webhook_code?: string;
  item_id?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json()) as PlaidWebhookPayload;

  const isTransactionSyncWebhook =
    payload.webhook_type === "TRANSACTIONS" &&
    payload.webhook_code === "SYNC_UPDATES_AVAILABLE";
  const isInvestmentHoldingsWebhook =
    payload.webhook_type === "HOLDINGS" &&
    payload.webhook_code === "DEFAULT_UPDATE";

  if (!isTransactionSyncWebhook && !isInvestmentHoldingsWebhook) {
    return Response.json({ ok: true, ignored: true });
  }

  if (!payload.item_id) {
    return Response.json(
      { ok: false, message: "Missing Plaid item_id" },
      { status: 400 },
    );
  }

  try {
    const result = isInvestmentHoldingsWebhook
      ? await syncPlaidInvestmentHoldings(payload.item_id)
      : await syncPlaidTransactions(payload.item_id);

    return Response.json({ ok: true, result });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("Plaid integration not found for item ")
    ) {
      return Response.json({
        ok: true,
        ignored: true,
        reason: "unknown_plaid_item",
      });
    }

    console.error("Failed to sync Plaid webhook data", error);

    return Response.json(
      { ok: false, message: "Failed to sync Plaid webhook data" },
      { status: 500 },
    );
  }
}
