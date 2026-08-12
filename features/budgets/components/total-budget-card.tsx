import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type {
  BudgetOverview,
  BudgetStatus,
} from "@/features/budgets/calculations";

type TotalBudgetCardProps = {
  overview: BudgetOverview;
};

export default function TotalBudgetCard({ overview }: TotalBudgetCardProps) {
  const statusCopy: Record<BudgetStatus, string> = {
    "on-track": "On Track",
    watch: "Watch",
    "over-budget": "Over Budget",
    "no-activity": "No Activity",
  };
  const statusVariant =
    overview.status === "over-budget"
      ? "destructive"
      : overview.status === "watch"
        ? "secondary"
        : overview.status === "no-activity"
          ? "secondary"
          : "success";
  const statusClassName =
    overview.status === "watch"
      ? "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100"
      : undefined;
  const spendingProgress = Math.min(100, Math.round(overview.percentUsed));
  const remainingLabel =
    overview.remainingBudget >= 0
      ? `${formatCurrency(overview.remainingBudget)} remaining`
      : `${formatCurrency(overview.remainingBudget)} over budget`;

  return (
    <Card className="p-3">
      <div className="flex flex-1 items-center justify-between">
        <p className="font-semibold text-gray-600">Monthly Spending</p>
        <Badge variant={statusVariant} className={statusClassName}>
          {statusCopy[overview.status]}
        </Badge>
      </div>
      <p className="text-3xl font-bold">
        {formatCurrency(overview.totalSpent)}{" "}
        <span className="text-gray-600 font-normal text-base">
          of {formatCurrency(overview.budgetAmount)}
        </span>
      </p>
      <Progress value={spendingProgress} />
      <div className="flex flex-1 items-center justify-between">
        <p>
          <span className="font-bold">{Math.round(overview.percentUsed)}%</span>{" "}
          <span className="text-gray-600">used</span>
        </p>
        <p>
          <span className="font-bold">{remainingLabel}</span>
        </p>
      </div>
    </Card>
  );
}

function formatCurrency(value: number) {
  return `$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
