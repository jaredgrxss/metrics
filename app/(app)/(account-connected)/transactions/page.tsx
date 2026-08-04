import requireSession from "@/features/auth/require-session";
import TransactionsTable from "@/features/transactions/components/table/transactions-table";
import SpendingCategories from "@/features/transactions/components/spending-categories";
import TransactionsChart, {
  type TransactionChartData,
} from "@/features/transactions/components/transactions-chart";
import { Separator } from "@/components/ui/separator";
import {
  columns,
  Payment,
} from "@/features/transactions/components/table/columns";
import { fetchUserTransactions } from "@/features/transactions/queries";

export default async function TransactionsPage() {
  const session = await requireSession();
  const transactions = await fetchUserTransactions(session.user.id);

  const payments: Payment[] = transactions.map((transaction) => ({
    id: transaction._id.toString(),
    merchantName: transaction.merchantName ?? "Unknown Merchant",
    date: transaction.date.toISOString(),
    amount: transaction.amount,
    account: transaction.financialAccountId.name,
  }));

  const spendingTransactions = transactions.map((transaction) => ({
    amount: transaction.amount,
    category: transaction.category ?? "OTHER",
  }));

  const chartTransactions: TransactionChartData[] = transactions
    .filter((transaction) => !transaction.pending)
    .map((transaction) => ({
      date: transaction.date.toISOString(),
      amount: transaction.amount,
    }));

  return (
    <section className="flex flex-col my-5 mx-2 gap-y-5">
      <div>
        <h1 className="font-bold text-xl">Transactions</h1>
        <p className="text-black/30 text-xs">Explore your spending history</p>
      </div>
      <TransactionsChart transactions={chartTransactions} />
      <Separator />
      <TransactionsTable columns={columns} data={payments} />
      <Separator />
      <div>
        <h1 className="font-bold text-xl">Top Categories</h1>
        <p className="text-black/30 text-xs">
          See where your spending is concentrated
        </p>
      </div>
      <SpendingCategories transactions={spendingTransactions} />
    </section>
  );
}
