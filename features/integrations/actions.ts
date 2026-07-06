"use server";
import { exchangePublicToken } from "@/lib/plaid";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";
import { connectDB } from "@/lib/db";

export async function saveIntegration(public_token: string) {
  try {
    const { access_token, item_id } = await exchangePublicToken(public_token);

    await connectDB();

    return { ok: true, message: "Integration saved successfully" };
  } catch (error) {
    return {
      ok: false,
      message: "Failed to save account integration",
    };
  }
}
