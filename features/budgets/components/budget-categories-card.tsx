import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { BudgetCategorySummary } from "@/features/budgets/calculations";
import { categoryIcons } from "@/features/budgets/components/category-icons";

type BudgetCategoriesCardProps = {
  categories: BudgetCategorySummary[];
};

export default function BudgetCategoriesCard({
  categories,
}: BudgetCategoriesCardProps) {
  return (
    <Card className="gap-0 overflow-hidden p-0">
      {categories.map((category, index) => {
        const CategoryIcon = categoryIcons[category.category];
        const progress = Math.min(100, Math.round(category.percentUsed));
        const progressColor =
          category.percentUsed >= 100
            ? "[&_[data-slot=progress-indicator]]:bg-destructive"
            : category.percentUsed >= 75
              ? "[&_[data-slot=progress-indicator]]:bg-amber-600"
              : "[&_[data-slot=progress-indicator]]:bg-emerald-600";

        return (
          <div
            key={category.category}
            className={
              index < categories.length - 1 ? "border-b px-4 py-4" : "px-4 py-4"
            }
          >
            <div className="flex items-center gap-3">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <CategoryIcon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold">
                  {category.label}
                </p>
                <p className="text-sm text-muted-foreground">
                  {category.transactionCount}{" "}
                  {category.transactionCount === 1
                    ? "transaction"
                    : "transactions"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold">
                  {formatCurrency(category.spent)}
                </p>
                <p className="text-sm text-muted-foreground">
                  of {formatCurrency(category.limit)}
                </p>
              </div>
            </div>
            <Progress
              value={progress}
              className={`ml-[60px] mt-3 w-[calc(100%-60px)] ${progressColor}`}
            />
          </div>
        );
      })}
    </Card>
  );
}

function formatCurrency(value: number) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}
