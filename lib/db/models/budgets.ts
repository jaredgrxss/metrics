import mongoose from "mongoose";
import {
  budgetCategories,
  type BudgetCategory,
} from "@/features/budgets/categories";

const { Schema } = mongoose;

export type Budget = {
  name: string;
  userId: string;
  categories: { category: BudgetCategory; limit: number }[];
  amount: number;
  active: boolean;
};

const BudgetCategorySchema = new Schema<Budget["categories"][number]>(
  {
    category: {
      type: String,
      enum: budgetCategories.map(({ key }) => key),
      required: true,
    },
    limit: {
      type: Number,
      min: 1,
      required: true,
    },
  },
  { _id: false },
);

const BudgetSchema = new Schema<Budget>(
  {
    name: {
      type: String,
      required: true,
      default: "Monthly Budget",
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
      max: 50_000,
    },
    categories: {
      type: [BudgetCategorySchema],
      required: true,
    },
    active: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    collection: "budgets",
    timestamps: true,
  },
);

BudgetSchema.index({ userId: 1, active: 1 });

export const BudgetModel =
  mongoose.models.Budget || mongoose.model<Budget>("Budget", BudgetSchema);
