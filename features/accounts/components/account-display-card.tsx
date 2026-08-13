import type { LucideIcon } from "lucide-react";
import {
  ChartNoAxesCombined,
  CreditCard,
  HandCoins,
  Landmark,
  Wallet,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import DeleteAccountDialog from "@/features/accounts/components/delete-account-dialog";
import type { FinancialAccountType } from "@/lib/db/models/financial_accounts";
import { Separator } from "@/components/ui/separator";

export type AccountCardData = {
  id: string;
  name: string;
  type: FinancialAccountType;
  subtype?: string;
  mask?: string;
  currentBalance?: number;
  availableBalance?: number;
  isoCurrencyCode?: string;
};

type AccountDisplayCardProps = {
  account: AccountCardData;
};

const accountIcons: Record<FinancialAccountType, LucideIcon> = {
  depository: Landmark,
  credit: CreditCard,
  loan: HandCoins,
  investment: ChartNoAxesCombined,
  other: Wallet,
};

const accountTypeLabels: Record<FinancialAccountType, string> = {
  depository: "Cash account",
  credit: "Credit account",
  loan: "Loan account",
  investment: "Investment account",
  other: "Financial account",
};

function formatCurrency(amount: number | undefined, currency = "USD") {
  if (amount === undefined) {
    return "—";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export default function AccountDisplayCard({
  account,
}: AccountDisplayCardProps) {
  const Icon = accountIcons[account.type];
  const accountLabel = account.subtype
    ? account.subtype.replaceAll("_", " ")
    : accountTypeLabels[account.type];

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-4 px-4">
        <Icon className="size-3" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xs font-semibold text-black">
            {account.name}
          </h2>
          <p className="truncate text-xs capitalize text-emerald-700">
            Synced Today
          </p>
        </div>
        <DeleteAccountDialog
          accountId={account.id}
          accountName={account.name}
        />
      </div>
      <Separator />

      <div className="flex justify-between gap-4 px-5">
        <div>
          <p className="text-sm text-black/50">Current balance</p>
          <p className="mt-1 text-xs font-semibold text-black">
            {formatCurrency(account.currentBalance, account.isoCurrencyCode)}
          </p>
        </div>
        {account.availableBalance !== undefined && (
          <div className="text-right">
            <p className="text-sm text-black/50">Available</p>
            <p className="mt-1 text-xs font-semibold text-emerald-800">
              {formatCurrency(
                account.availableBalance,
                account.isoCurrencyCode,
              )}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
