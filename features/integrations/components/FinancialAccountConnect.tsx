"use client";

import LoadingSkeleton from "@/components/LoadingSkeleton";
import { usePlaidLink, PlaidLinkOptions } from "react-plaid-link";

export function FinancialAccountConnect({
  linkToken,
}: {
  linkToken: string | null;
}) {
  const config: PlaidLinkOptions = {
    onSuccess: (public_token, metadata) => {},
    onExit: (err, metadata) => {},
    token: linkToken,
  };

  const { open, exit, ready } = usePlaidLink(config);

  if (!linkToken) {
    return (
      <section>
        <h1>Unable to connect accounts</h1>
      </section>
    );
  }

  if (!ready) return <LoadingSkeleton variant="form" />;

  return (
    <section>
      <h1>Connect your financial accounts</h1>
      <p>
        Metrics usees Plaid to securely connect your accounts and sync
        transactions
      </p>

      <button type="button" onClick={() => open()}>
        Connect account
      </button>
    </section>
  );
}
