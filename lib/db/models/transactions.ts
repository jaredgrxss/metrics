import mongoose from "mongoose";

const { Schema } = mongoose;

export type Transaction = {
  userId: string;
  financialAccountId: mongoose.Types.ObjectId;
  plaidIntegrationId: mongoose.Types.ObjectId;
  plaidAccountId: string;
  plaidTransactionId: string;
  name: string;
  merchantName?: string;
  amount: number;
  date: Date;
  pending: boolean;
  category?: string;
  isoCurrencyCode?: string;
};

const TransactionSchema = new Schema<Transaction>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    financialAccountId: {
      type: Schema.Types.ObjectId,
      ref: "FinancialAccount",
      required: true,
      index: true,
    },
    plaidIntegrationId: {
      type: Schema.Types.ObjectId,
      ref: "PlaidIntegration",
      required: true,
      index: true,
    },
    plaidAccountId: {
      type: String,
      required: true,
      index: true,
    },
    plaidTransactionId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    merchantName: {
      type: String,
    },
    amount: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    pending: {
      type: Boolean,
      default: false,
      required: true,
    },
    category: {
      type: String,
    },
    isoCurrencyCode: {
      type: String,
    },
  },
  {
    collection: "transactions",
    timestamps: true,
  },
);

TransactionSchema.index({ userId: 1, plaidTransactionId: 1 }, { unique: true });
TransactionSchema.index({ userId: 1, date: -1 });

export const TransactionModel =
  mongoose.models.Transaction ||
  mongoose.model<Transaction>("Transaction", TransactionSchema);
