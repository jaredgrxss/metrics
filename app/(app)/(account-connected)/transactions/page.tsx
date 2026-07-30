import requireSession from "@/features/auth/require-session";
import TransactionsTable from "@/features/transactions/components/TransactionsTable";
import { fetchUserTransactions } from "@/features/transactions/queries";

export default async function TransactionsPage() {
  const session = await requireSession();
  const transactions = await fetchUserTransactions(session.user.id);

  return (
    <section className="flex flex-col m-1">
      <h1 className="font-bold text-xl">Transactions</h1>
      <p className="text-black/30 text-xs">Explore your spending history</p>
      <TransactionsTable transactions={transactions} />
    </section>
  );
}
