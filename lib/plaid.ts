import "server-only";

import {
  AccountsGetRequest,
  Configuration,
  CountryCode,
  ItemRemoveRequest,
  ItemPublicTokenExchangeRequest,
  LinkTokenCreateRequest,
  PlaidApi,
  PlaidEnvironments,
  Products,
} from "plaid";
import type {
  InvestmentsHoldingsGetRequest,
  TransactionsSyncRequest,
} from "plaid";

type PlaidEnvironment = keyof typeof PlaidEnvironments;
export type PlaidLinkType = "transactions" | "investments";

export function getPlaidLinkType(type?: string): PlaidLinkType {
  return type === "investments" ? "investments" : "transactions";
}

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

export async function createPlaidLinkToken(
  userId: string,
  type: PlaidLinkType = "transactions",
) {
  const client = getPlaidClient();

  const config: LinkTokenCreateRequest = {
    client_name: "Metrics",
    country_codes: [CountryCode.Us],
    language: "en",
    products:
      type === "investments" ? [Products.Investments] : [Products.Transactions],
    webhook: process.env.PLAID_WEBHOOK_URL,
    redirect_uri: process.env.PLAID_REDIRECT_URI,
    user: {
      client_user_id: userId,
    },
  };

  if (type === "transactions") {
    config.transactions = {
      days_requested: 730,
    };
  }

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

export async function removePlaidItem(accessToken: string) {
  const client = getPlaidClient();
  const config: ItemRemoveRequest = {
    access_token: accessToken,
  };

  await client.itemRemove(config);
}

export async function fetchAccounts(access_token: string) {
  const client = getPlaidClient();

  const config: AccountsGetRequest = {
    access_token,
  };

  const response = await client.accountsGet(config);

  return {
    accounts: response.data.accounts,
    item: response.data.item,
  };
}

export async function fetchTransactions(params: {
  accessToken: string;
  cursor?: string;
}) {
  const client = getPlaidClient();

  const config: TransactionsSyncRequest = {
    access_token: params.accessToken,
    cursor: params.cursor,
    count: 500,
  };

  const response = await client.transactionsSync(config);

  return response.data;
}

export async function fetchInvestmentHoldings(params: { accessToken: string }) {
  const client = getPlaidClient();

  const config: InvestmentsHoldingsGetRequest = {
    access_token: params.accessToken,
  };

  const response = await client.investmentsHoldingsGet(config);

  return {
    accounts: response.data.accounts,
    holdings: response.data.holdings,
    securities: response.data.securities,
  };
}
