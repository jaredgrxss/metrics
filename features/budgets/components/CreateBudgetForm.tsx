import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SheetFooter } from "@/components/ui/sheet";
import {
  budgetCategories as budgetCategoryOptions,
  type BudgetCategory,
} from "@/features/budgets/categories";
import { createBudget } from "@/features/budgets/actions";

import {
  Car,
  Clapperboard,
  Hammer,
  HandHeart,
  HeartPulse,
  House,
  Landmark,
  Plane,
  Shapes,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const categoryIcons: Record<BudgetCategory, LucideIcon> = {
  food: Utensils,
  shopping: ShoppingBag,
  entertainment: Clapperboard,
  housing: House,
  transportation: Car,
  travel: Plane,
  health: HeartPulse,
  "personal-care": Sparkles,
  home: Hammer,
  services: Wrench,
  "government-and-giving": HandHeart,
  "bank-fees": Landmark,
  other: Shapes,
};

type BudgetCategoryEntry = {
  id: string;
  category: BudgetCategory | null;
  limit: number;
};

export default function CreateBudgetForm() {
  const [isPending, startTransition] = useTransition();
  const [budgetCategories, setBudgetCategories] = useState<
    BudgetCategoryEntry[]
  >([]);
  const [totalBudgetAmount, setTotalBudgetAmount] = useState("");
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const selectedCategories = new Set(
    budgetCategories
      .map((entry) => entry.category)
      .filter((category): category is BudgetCategory => category !== null),
  );
  const numericBudgetAmount =
    Number(totalBudgetAmount.replaceAll(",", "")) || 0;
  const assignedBudgetAmount = budgetCategories.reduce(
    (total, category) => total + category.limit,
    0,
  );
  const remainingBudgetAmount = numericBudgetAmount - assignedBudgetAmount;
  const progress =
    numericBudgetAmount > 0
      ? (assignedBudgetAmount / numericBudgetAmount) * 100
      : 0;
  const MAX_MONTHLY_BUDGET = 50_000;

  function handleBudgetChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digits = event.currentTarget.value.replace(/\D/g, "");

    if (!digits) {
      setTotalBudgetAmount("");
      return;
    }

    const amount = Math.min(Number(digits), MAX_MONTHLY_BUDGET);
    setTotalBudgetAmount(amount.toLocaleString("en-US"));
  }

  function handleAddCategory() {
    setBudgetCategories((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        category: null,
        limit: 0,
      },
    ]);
  }

  function handleDeleteCategory(id: string) {
    setBudgetCategories((currentCategories) =>
      currentCategories.filter((item) => item.id !== id),
    );
  }

  function handleCategoryChange(id: string, category: BudgetCategory) {
    setBudgetCategories((current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, category } : entry,
      ),
    );
  }

  function handleCategoryLimitChange(id: string, limit: number) {
    setBudgetCategories((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, limit } : entry)),
    );
  }

  function getAvailableCategoryOptions(currentCategory: BudgetCategory | null) {
    return budgetCategoryOptions
      .filter(
        ({ key }) => key === currentCategory || !selectedCategories.has(key),
      )
      .map(({ key, label }) => ({
        value: key,
        label,
      }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (numericBudgetAmount <= 0) {
      setSubmissionError("Enter a monthly budget amount.");
      return;
    }

    if (
      budgetCategories.length === 0 ||
      budgetCategories.some(
        ({ category, limit }) => category === null || limit <= 0,
      )
    ) {
      setSubmissionError("Select a category and limit for every row.");
      return;
    }

    if (assignedBudgetAmount > numericBudgetAmount) {
      setSubmissionError("Category limits cannot exceed your monthly budget.");
      return;
    }

    setSubmissionError(null);

    const categories = budgetCategories.flatMap(({ category, limit }) =>
      category ? [{ category, limit }] : [],
    );

    startTransition(async () => {
      const result = await createBudget({
        amount: numericBudgetAmount,
        categories,
      });

      if (!result.ok) {
        setSubmissionError(result.message);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 py-4">
        <h1 className="uppercase text-xs font-semibold text-gray-600">
          Monthly Budget
        </h1>
        <InputGroup className="py-5 px-2">
          <InputGroupInput
            type="text"
            inputMode="numeric"
            placeholder="2,500"
            value={totalBudgetAmount}
            onChange={handleBudgetChange}
            className="text-2xl text-black"
          />
          <InputGroupAddon>
            <InputGroupText className="text-2xl text-black">$</InputGroupText>
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <p>per month</p>
          </InputGroupAddon>
        </InputGroup>
        <div className="flex justify-between">
          <p className="text-gray-600">
            ${assignedBudgetAmount.toLocaleString()} assigned
          </p>
          <p className="font-semibold text-green-800">
            ${remainingBudgetAmount.toLocaleString()} remaining
          </p>
        </div>
        <Progress value={Math.min(progress, 100)} />

        <div className="flex justify-between items-center">
          <p className="font-semibold text-sm">Categories</p>
          <Button
            type="button"
            variant="ghost"
            className="text-primary font-semibold tracking-tight text-sm"
            onClick={() => handleAddCategory()}
          >
            + Add Categories
          </Button>
        </div>
        {budgetCategories.length > 0 && (
          <Card>
            {budgetCategories.map((category, index) => {
              const availableCategoryOptions = getAvailableCategoryOptions(
                category.category,
              );
              const CategoryIcon = category.category
                ? categoryIcons[category.category]
                : Shapes;
              return (
                <div key={index} className="flex flex-col gap-3">
                  <div className="flex mx-5 gap-3 items-center">
                    <CategoryIcon className="size-4 text-muted-foreground" />
                    <Select
                      items={availableCategoryOptions}
                      value={category.category}
                      onValueChange={(value) => {
                        if (value) {
                          handleCategoryChange(category.id, value);
                        }
                      }}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {availableCategoryOptions.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <InputGroup className="w-1/4">
                      <InputGroupInput
                        type="text"
                        inputMode="numeric"
                        placeholder="100"
                        value={category.limit || ""}
                        onChange={(event) => {
                          const limit =
                            Number(
                              event.currentTarget.value.replace(/\D/g, ""),
                            ) || 0;
                          handleCategoryLimitChange(category.id, limit);
                        }}
                        className="text-black"
                      />
                      <InputGroupAddon>
                        <InputGroupText className="text-black">
                          $
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <Button
                      type="button"
                      onClick={() => handleDeleteCategory(category.id)}
                      variant="ghost"
                      className="text-destructive"
                    >
                      X
                    </Button>
                  </div>
                  {index !== budgetCategories.length - 1 && <Separator />}
                </div>
              );
            })}
          </Card>
        )}
        {submissionError && (
          <p className="text-sm text-destructive">{submissionError}</p>
        )}
      </section>
      <SheetFooter className="shrink-0 border-t">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating..." : "Create Budget"}
        </Button>
      </SheetFooter>
    </form>
  );
}
