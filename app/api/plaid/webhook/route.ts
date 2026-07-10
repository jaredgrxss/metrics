import syncPlaidTransactions from "@/features/transactions/sync";

type PlaidWebhookPayload = {
  webhook_type?: string;
  webhook_code?: string;
  item_id?: string;
};

export async function POST(request: Request) {
  const payload = (await request.json()) as PlaidWebhookPayload;

  if (
    payload.webhook_type !== "TRANSACTIONS" ||
    payload.webhook_code !== "SYNC_UPDATES_AVAILABLE"
  ) {
    return Response.json({ ok: true, ignored: true });
  }

  if (!payload.item_id) {
    return Response.json(
      { ok: false, message: "Missing Plaid item_id" },
      { status: 400 },
    );
  }

  try {
    const result = await syncPlaidTransactions(payload.item_id);

    return Response.json({ ok: true, result });
  } catch (error) {
    console.error("Failed to sync transactions from Plaid webhook", error);

    return Response.json(
      { ok: false, message: "Failed to sync transactions" },
      { status: 500 },
    );
  }
}
