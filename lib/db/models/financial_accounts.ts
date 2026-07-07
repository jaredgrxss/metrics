import mongoose from "mongoose";

const { Schema } = mongoose;

export const FINANCIAL_ACCOUNT_TYPES = [
  "depository",
  "credit",
  "loan",
  "investment",
  "other",
] as const;

export type FinancialAccountType = (typeof FINANCIAL_ACCOUNT_TYPES)[number];

export type FinancialAccount = {
  userId: string;
  plaidIntegrationId: mongoose.Types.ObjectId;
  plaidItemId: string;
  plaidAccountId: string;
  name: string;
  officialName?: string;
  type: FinancialAccountType;
  subtype?: string;
  mask?: string;
  currentBalance?: number;
  availableBalance?: number;
  isoCurrencyCode?: string;
  isActive: boolean;
};

const FinancialAccountSchema = new Schema<FinancialAccount>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    plaidIntegrationId: {
      type: Schema.Types.ObjectId,
      ref: "PlaidIntegration",
      required: true,
      index: true,
    },
    plaidItemId: {
      type: String,
      required: true,
      index: true,
    },
    plaidAccountId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    officialName: {
      type: String,
    },
    type: {
      type: String,
      enum: FINANCIAL_ACCOUNT_TYPES,
      required: true,
    },
    subtype: {
      type: String,
    },
    mask: {
      type: String,
    },
    currentBalance: {
      type: Number,
    },
    availableBalance: {
      type: Number,
    },
    isoCurrencyCode: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
  },
  {
    collection: "financial_accounts",
    timestamps: true,
  },
);

FinancialAccountSchema.index(
  { userId: 1, plaidAccountId: 1 },
  { unique: true },
);

export const FinancialAccountModel =
  mongoose.models.FinancialAccount ||
  mongoose.model<FinancialAccount>("FinancialAccount", FinancialAccountSchema);
