import type { Budget } from "@/lib/db/models/budgets";
import type { BudgetTransaction } from "@/features/budgets/queries";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

type TotalBudgetCardProps = {
  budget: Budget;
  transactions: BudgetTransaction[];
};

export default function TotalBudgetCard({
  budget,
  transactions,
}: TotalBudgetCardProps) {
  const totalSpend = transactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const spendingProgress = Math.min(
    100,
    Math.round((totalSpend / budget.amount) * 100),
  );
  return (
    <Card className="p-3">
      <div className="flex flex-1 items-center justify-between">
        <p className="font-semibold text-gray-600">Monthly Spending</p>
        <Badge variant="success" className="font-semibold">
          On Track
        </Badge>
      </div>
      <p className="text-3xl font-bold">
        ${totalSpend.toLocaleString()}{" "}
        <span className="text-gray-600 font-normal text-base">
          of ${budget.amount.toLocaleString()}
        </span>
      </p>
      <Progress value={spendingProgress} />
      <div className="flex flex-1 items-center justify-between">
        <p>
          <span className="font-bold">{spendingProgress}%</span>{" "}
          <span className="text-gray-600">used</span>
        </p>
        <p>
          <span className="font-bold">
            ${(budget.amount - totalSpend).toLocaleString()}
          </span>{" "}
          <span className="text-gray-600">remaining</span>
        </p>
      </div>
    </Card>
  );
}
