import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fetchAccounts } from "@/features/accounts/queries";
import requireSession from "@/features/auth/require-session";
import AccountDisplayCard from "@/features/accounts/components/account-display-card";

export default async function AccountsPage() {
  const session = await requireSession();
  const accounts = await fetchAccounts(session.user.id);
  const totalTrackedBalance = accounts.reduce(
    (total, account) => total + (account.currentBalance ?? 0),
    0,
  );
  const uniqueInstitutions = new Set(
    accounts.map((account) => account.plaidItemId),
  );

  return (
    <section className="flex flex-col my-5 mx-2 gap-y-5">
      <div>
        <p className="text-black/50 font-semibold text-sm">
          Connected Accounts
        </p>
        <h1 className="font-bold text-2xl">Your Accounts</h1>
      </div>
      <Card className="p-4">
        <div className="flex flex-1 justify-between gap-4">
          <p className="text-black/50">Total tracked balance</p>
          <p className="text-sm font-semibold">{accounts.length} accounts</p>
        </div>

        <p className="font-semibold text-3xl">
          {new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
          }).format(totalTrackedBalance)}
        </p>
        <div className="flex flex-1 gap-x-4">
          <p className="text-black/50">
            {uniqueInstitutions.size} institutions
          </p>
          <p className="text-emerald-800">Synced Today</p>
        </div>
      </Card>
      <p className="text-lg font-semibold">Linked accounts</p>
      <div className="flex flex-col gap-y-5">
        {accounts.map((account) => (
          <AccountDisplayCard
            key={account._id.toString()}
            account={{
              id: account._id.toString(),
              name: account.name,
              type: account.type,
              subtype: account.subtype,
              mask: account.mask,
              currentBalance: account.currentBalance,
              availableBalance: account.availableBalance,
              isoCurrencyCode: account.isoCurrencyCode,
            }}
          />
        ))}
      </div>
      <Button>+ Add another account</Button>
      <p className="text-black/50 text-xs text-center">
        Choose whether you want to connect transaction activity or investment
        holdings
      </p>
    </section>
  );
}
