import requireSession from "@/features/auth/require-session";
import { Card } from "@/components/ui/card";
import {
  fetchTransactionsForMonth,
  getActiveUserBudget,
} from "@/features/budgets/queries";
import SetupBudget from "@/features/budgets/components/setup-budget";
import TotalBudgetCard from "@/features/budgets/components/total-budget-card";

export default async function BudgetsPage() {
  const session = await requireSession();
  const currentDate = new Date();
  const currentMonth = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(currentDate);

  const [budget, transactions] = await Promise.all([
    getActiveUserBudget(session.user.id),
    fetchTransactionsForMonth(
      session.user.id,
      currentDate.getUTCMonth() + 1,
      currentDate.getUTCFullYear(),
    ),
  ]);

  if (!budget) return <SetupBudget />;

  return (
    <section className="flex flex-col my-5 mx-2 gap-y-5">
      <div>
        <p className="text-black/50 font-semibold text-sm">{currentMonth}</p>
        <h1 className="font-bold text-2xl">Your Budget</h1>
      </div>
      <TotalBudgetCard budget={budget} transactions={transactions} />
      <div className="flex flex-1 justify-between gap-5">
        <Card className="flex-1 p-3">
          <p className="text-gray-600">Daily average</p>
        </Card>
        <Card className="flex-1 p-3">
          <p className="text-gray-600">Days remaining</p>
        </Card>
      </div>
    </section>
  );
}
