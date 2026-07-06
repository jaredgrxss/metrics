import mongoose from "mongoose";

const { Schema } = mongoose;

export type Transaction = Record<string, never>;

const TransactionSchema = new Schema<Transaction>(
  {},
  {
    collection: "transactions",
    timestamps: true,
  },
);

export const TransactionModel =
  mongoose.models.Transaction ||
  mongoose.model<Transaction>("Transaction", TransactionSchema);
