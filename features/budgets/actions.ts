"use server";

import requireSession from "@/features/auth/require-session";
import {
  budgetCategories,
  type BudgetCategory,
} from "@/features/budgets/categories";
import { connectDB } from "@/lib/db";
import { BudgetModel } from "@/lib/db/models/budgets";
import { revalidatePath } from "next/cache";

type CreateBudgetInput = {
  amount: number;
  categories: { category: BudgetCategory; limit: number }[];
};

type CreateBudgetResult = { ok: true } | { ok: false; message: string };

export async function createBudget(
  input: CreateBudgetInput,
): Promise<CreateBudgetResult> {
  const session = await requireSession();
  const validCategories = new Set(budgetCategories.map(({ key }) => key));
  const selectedCategories = input.categories.map(({ category }) => category);
  const assignedAmount = input.categories.reduce(
    (total, { limit }) => total + limit,
    0,
  );

  if (
    !Number.isFinite(input.amount) ||
    input.amount <= 0 ||
    input.amount > 50_000
  ) {
    return { ok: false, message: "Enter a monthly budget up to $50,000." };
  }

  if (
    input.categories.length === 0 ||
    input.categories.some(
      ({ category, limit }) =>
        !validCategories.has(category) || !Number.isFinite(limit) || limit <= 0,
    )
  ) {
    return {
      ok: false,
      message: "Select a category and limit for every row.",
    };
  }

  if (new Set(selectedCategories).size !== selectedCategories.length) {
    return { ok: false, message: "Each category can only be used once." };
  }

  if (assignedAmount > input.amount) {
    return {
      ok: false,
      message: "Category limits cannot exceed your monthly budget.",
    };
  }

  try {
    await connectDB();

    await BudgetModel.create({
      name: "Monthly Budget",
      userId: session.user.id,
      amount: input.amount,
      categories: input.categories,
      active: true,
    });
  } catch (error) {
    console.error("Failed to create budget", error);
    return { ok: false, message: "Unable to create your budget right now." };
  }

  revalidatePath("/budgets");
  return { ok: true };
}
