import requireSession from "@/features/auth/require-session";
import { getActiveUserBudget } from "@/features/budgets/queries";
import SetupBudget from "@/features/budgets/components/SetupBudget";

export default async function BudgetsPage() {
  const session = await requireSession();

  const budget = getActiveUserBudget(session.user.id);

  if (!budget) return <SetupBudget />;

  return (
    <section className="flex flex-col my-5 mx-2 gap-y-5">
      <div>
        <h1 className="font-bold text-xl">Budgets</h1>
        <p className="text-black/30 text-xs">Manage your money smarter</p>
      </div>
    </section>
  );
}
