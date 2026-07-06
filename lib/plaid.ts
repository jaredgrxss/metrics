import "server-only";

import {
  Configuration,
  CountryCode,
  ItemPublicTokenExchangeRequest,
  LinkTokenCreateRequest,
  PlaidApi,
  PlaidEnvironments,
  Products,
} from "plaid";

type PlaidEnvironment = keyof typeof PlaidEnvironments;

function getPlaidClient() {
  const plaidClientId = process.env.PLAID_CLIENT_ID;
  const plaidSecret = process.env.PLAID_SECRET;
  const plaidEnv = (process.env.PLAID_ENV ?? "sandbox") as PlaidEnvironment;

  if (!plaidClientId || !plaidSecret) {
    throw new Error("Plaid environment variables are missing");
  }

  const configuration = new Configuration({
    basePath: PlaidEnvironments[plaidEnv],
    baseOptions: {
      headers: {
        "PLAID-CLIENT-ID": plaidClientId,
        "PLAID-SECRET": plaidSecret,
      },
    },
  });

  return new PlaidApi(configuration);
}

export async function createPlaidLinkToken(userId: string) {
  const client = getPlaidClient();

  const redirectUri = process.env.PLAID_REDIRECT_URI;
  const webhook = process.env.PLAID_WEBHOOK_URL;

  const config: LinkTokenCreateRequest = {
    client_name: "Metrics",
    country_codes: [CountryCode.Us],
    language: "en",
    products: [Products.Transactions, Products.Investments],
    user: {
      client_user_id: userId,
    },
    // ...(redirectUri ? { redirect_uri: redirectUri } : {}),
    // ...(webhook ? { webhook } : {}),
  };

  const response = await client.linkTokenCreate(config);

  return response.data.link_token;
}

export async function exchangePublicToken(public_token: string) {
  const client = getPlaidClient();

  const config: ItemPublicTokenExchangeRequest = {
    public_token,
  };
  const response = await client.itemPublicTokenExchange(config);

  return {
    item_id: response.data.item_id,
    access_token: response.data.access_token,
  };
}

export async function removePlaidItem() {}
