import mongoose from "mongoose";

const { Schema } = mongoose;

export type InvestmentHoldingSnapshot = {
  userId: string;
  financialAccountId: mongoose.Types.ObjectId;
  plaidIntegrationId: mongoose.Types.ObjectId;
  plaidItemId: string;
  plaidAccountId: string;
  accountName: string;
  accountType?: string;
  accountSubtype?: string;
  plaidSecurityId: string;
  securityName?: string;
  tickerSymbol?: string;
  securityType?: string;
  snapshotDate: Date;
  quantity: number;
  institutionPrice: number;
  institutionPriceAsOf?: Date;
  institutionValue: number;
  costBasis?: number;
  isoCurrencyCode?: string;
};

const InvestmentHoldingSnapshotSchema = new Schema<InvestmentHoldingSnapshot>(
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
    accountName: {
      type: String,
      required: true,
    },
    accountType: {
      type: String,
    },
    accountSubtype: {
      type: String,
    },
    plaidSecurityId: {
      type: String,
      required: true,
      index: true,
    },
    securityName: {
      type: String,
    },
    tickerSymbol: {
      type: String,
    },
    securityType: {
      type: String,
    },
    snapshotDate: {
      type: Date,
      required: true,
      index: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    institutionPrice: {
      type: Number,
      required: true,
    },
    institutionPriceAsOf: {
      type: Date,
    },
    institutionValue: {
      type: Number,
      required: true,
    },
    costBasis: {
      type: Number,
    },
    isoCurrencyCode: {
      type: String,
    },
  },
  {
    collection: "investment_holdings_snapshots",
    timestamps: true,
  },
);

InvestmentHoldingSnapshotSchema.index(
  { userId: 1, plaidAccountId: 1, plaidSecurityId: 1, snapshotDate: 1 },
  { unique: true },
);
InvestmentHoldingSnapshotSchema.index({ userId: 1, snapshotDate: -1 });

export const InvestmentHoldingSnapshotModel =
  mongoose.models.InvestmentHoldingSnapshot ||
  mongoose.model<InvestmentHoldingSnapshot>(
    "InvestmentHoldingSnapshot",
    InvestmentHoldingSnapshotSchema,
  );
