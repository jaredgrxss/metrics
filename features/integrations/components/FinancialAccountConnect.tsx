"use client";

import LoadingSkeleton from "@/components/LoadingSkeleton";
import { usePlaidLink, PlaidLinkOptions } from "react-plaid-link";
import { useState } from "react";
import { saveIntegration } from "../actions";
import { useRouter } from "next/navigation";

export function FinancialAccountConnect({
  linkToken,
}: {
  linkToken: string | null;
}) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const config: PlaidLinkOptions = {
    onSuccess: async (public_token) => {
      setIsConnecting(true);
      setError(null);

      const result = await saveIntegration(public_token);

      if (!result.ok) {
        setError(result.message);
        setIsConnecting(false);
        return;
      }

      router.replace("/dashboard");
    },
    onExit: (err) => {
      if (err) {
        console.error(err);
        setError("Unable to connect your account. Please try again.");
      }
    },
    token: linkToken,
  };

  const { open, ready } = usePlaidLink(config);

  if (!linkToken) {
    return (
      <section className="flex h-full items-center justify-center px-5">
        <div className="w-full max-w-md text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-black/35">
            Account connection
          </p>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-black">
            Unable to start connection
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-black/50">
            We could not prepare the secure account connection flow. Please
            refresh the page and try again.
          </p>
        </div>
      </section>
    );
  }

  if (!ready) return <LoadingSkeleton variant="form" />;

  return (
    <section className="flex h-full items-center justify-center px-5">
      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-black/35">
            Secure account connection
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">
            Connect your financial accounts
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-black/50">
            Metrics uses Plaid to securely connect your accounts, sync
            transactions, and keep your financial dashboard current.
          </p>
        </div>

        <div className="mt-7 border-y border-black/10 py-5">
          <div className="grid gap-3 text-sm text-black/55">
            <div className="flex items-start gap-3">
              <span className="mt-1 size-1.5 rounded-full bg-blue-800" />
              <p>Connect checking, credit, and investment accounts.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 size-1.5 rounded-full bg-blue-800" />
              <p>Import transactions for budgeting and reporting.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-1 size-1.5 rounded-full bg-blue-800" />
              <p>Your bank credentials are handled by Plaid, not Metrics.</p>
            </div>
          </div>
        </div>

        <button
          className="mt-7 flex w-full cursor-pointer items-center justify-center rounded-xl bg-blue-800 px-4 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-900 active:bg-blue-950 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          onClick={() => open()}
          disabled={!ready || isConnecting}
        >
          {isConnecting ? "Connecting..." : "Connect account"}
        </button>

        <p className="mt-4 text-center text-xs leading-5 text-black/35">
          You can disconnect accounts later from settings.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-center text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
