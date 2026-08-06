import mongoose from "mongoose";

const { Schema } = mongoose;

type BudgetCategory =
  | "food"
  | "shopping"
  | "entertainment"
  | "housing"
  | "transportation"
  | "travel"
  | "health"
  | "personal-care"
  | "home"
  | "services"
  | "giving"
  | "bank-fees"
  | "other";

export type Budget = {
  name: string;
  userId: string;
  categories: { category: BudgetCategory; limit: number }[];
  amount: number;
  active: boolean;
};

const BudgetSchema = new Schema<Budget>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    active: {
      type: Boolean,
      required: true,
    },
  },
  {
    collection: "transactions",
    timestamps: true,
  },
);

BudgetSchema.index({ userId: 1 });

export const BudgetModel =
  mongoose.models.Transaction || mongoose.model<Budget>("Budget", BudgetSchema);
