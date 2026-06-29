import mongoose from "mongoose";

const { Schema } = mongoose;

export const PLAID_INTEGRATION_STATUSES = [
  "connected",
  "requires_update",
  "disconnected",
  "error",
] as const;

export type PlaidIntegrationStatus =
  (typeof PLAID_INTEGRATION_STATUSES)[number];

export type PlaidIntegration = {
  userId: string;
  status: PlaidIntegrationStatus;
  plaidAccessToken: string;
  plaidItemId: string;
  institutionId?: string;
  institutionName?: string;
  products: string[];
  transactionsCursor?: string;
  connectedAt: Date;
  lastSyncedAt?: Date;
};

const PlaidIntegrationSchema = new Schema<PlaidIntegration>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: PLAID_INTEGRATION_STATUSES,
      default: "connected",
      required: true,
    },
    plaidAccessToken: {
      type: String,
      required: true,
    },
    plaidItemId: {
      type: String,
      required: true,
      index: true,
    },
    institutionId: {
      type: String,
    },
    institutionName: {
      type: String,
    },
    products: {
      type: [String],
      default: [],
    },
    transactionsCursor: {
      type: String,
    },
    connectedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    lastSyncedAt: {
      type: Date,
    },
  },
  {
    collection: "plaid_integrations",
    timestamps: true,
  },
);

PlaidIntegrationSchema.index({ userId: 1, plaidItemId: 1 }, { unique: true });

export const PlaidIntegrationModel =
  mongoose.models.PlaidIntegration ||
  mongoose.model<PlaidIntegration>("PlaidIntegration", PlaidIntegrationSchema);
