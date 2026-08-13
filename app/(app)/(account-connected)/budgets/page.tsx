import requireSession from "@/features/auth/require-session";
import {
  calculateBudgetCategorySummaries,
  calculateBudgetOverview,
} from "@/features/budgets/calculations";
import {
  fetchTransactionsForMonth,
  getActiveUserBudget,
} from "@/features/budgets/queries";
import SetupBudget from "@/features/budgets/components/setup-budget";
import TotalBudgetCard from "@/features/budgets/components/total-budget-card";
import BudgetStatsCards from "@/features/budgets/components/budget-stats-cards";
import BudgetCategoriesCard from "@/features/budgets/components/budget-categories-card";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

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
      currentDate,
    ),
  ]);

  if (!budget) return <SetupBudget />;

  const budgetOverview = calculateBudgetOverview(
    budget,
    transactions,
    currentDate,
  );
  const budgetCategories = calculateBudgetCategorySummaries(
    budget.categories,
    transactions,
  );

  return (
    <section className="flex flex-col mt-5 mb-5 mx-2 gap-y-5">
      <div>
        <p className="text-black/50 font-semibold text-sm">{currentMonth}</p>
        <h1 className="font-bold text-2xl">Your Budget</h1>
      </div>
      <TotalBudgetCard overview={budgetOverview} />
      <BudgetStatsCards overview={budgetOverview} />
      <div className="flex flex-1 justify-between px-2">
        <p className="font-semibold">Categories</p>
        <Button
          variant="ghost"
          className="cursor-pointer text-primary font-semibold text-base"
        >
          Edit limits
        </Button>
      </div>
      <BudgetCategoriesCard categories={budgetCategories} />
    </section>
  );
}
