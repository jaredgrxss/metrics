import { Card } from "@/components/ui/card";
import type { BudgetOverview } from "@/features/budgets/calculations";

type BudgetStatsCardsProps = {
  overview: BudgetOverview;
};

function formatCurrency(value: number) {
  return `$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function BudgetStatsCards({ overview }: BudgetStatsCardsProps) {
  const paceDescription =
    Math.abs(overview.paceDifference) < 0.01
      ? "At daily pace"
      : overview.paceDifference > 0
        ? `${formatCurrency(overview.paceDifference)} below daily pace`
        : `${formatCurrency(overview.paceDifference)} above daily pace`;

  return (
    <div className="flex flex-1 justify-between gap-5">
      <Card className="flex-1 gap-2 p-3">
        <p className="text-gray-600">Daily average</p>
        <p className="text-2xl font-bold">
          {formatCurrency(overview.dailyAverage)}
          <span className="text-sm font-normal text-gray-600"> / day</span>
        </p>
        <p
          className={
            overview.paceDifference >= 0
              ? "text-xs text-emerald-700 font-semibold"
              : "text-xs text-amber-700 font-semibold"
          }
        >
          {paceDescription}
        </p>
      </Card>
      <Card className="flex-1 gap-2 p-3">
        <p className="text-gray-600">Days remaining</p>
        <p className="text-2xl font-bold">
          {overview.daysRemaining}
          <span className="text-sm font-normal text-gray-600">
            {overview.daysRemaining === 1 ? " day" : " days"}
          </span>
        </p>
        <p className="text-xs text-gray-600 font-semibold">
          {formatCurrency(overview.remainingDailyAllowance)} / day available
        </p>
      </Card>
    </div>
  );
}
