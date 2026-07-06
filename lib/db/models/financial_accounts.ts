import mongoose from "mongoose";

const { Schema } = mongoose;

export type FinancialAccount = Record<string, never>;

const FinancialAccountSchema = new Schema<FinancialAccount>(
  {},
  {
    collection: "financial_accounts",
    timestamps: true,
  },
);

export const FinancialAccountModel =
  mongoose.models.FinancialAccount ||
  mongoose.model<FinancialAccount>("FinancialAccount", FinancialAccountSchema);
