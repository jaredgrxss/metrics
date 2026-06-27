import mongoose from "mongoose";

const { Schema } = mongoose;

export const INTEGRATION_PROVIDERS = ["google_health"] as const;
export const INTEGRATION_STATUSES = [
  "connected",
  "revoked",
  "expired",
] as const;

export type IntegrationProvider = (typeof INTEGRATION_PROVIDERS)[number];
export type IntegrationStatus = (typeof INTEGRATION_STATUSES)[number];

export type UserIntegration = {
  userId: string;
  provider: IntegrationProvider;
  status: IntegrationStatus;
  scopes: string[];
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  connectedAt: Date;
  lastSyncedAt?: Date;
};

const UserIntegrationSchema = new Schema<UserIntegration>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: INTEGRATION_PROVIDERS,
      required: true,
    },
    status: {
      type: String,
      enum: INTEGRATION_STATUSES,
      default: "connected",
      required: true,
    },
    scopes: {
      type: [String],
      default: [],
    },
    accessToken: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
    },
    expiresAt: {
      type: Date,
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
    collection: "user_integrations",
    timestamps: true,
  },
);

UserIntegrationSchema.index({ userId: 1, provider: 1 }, { unique: true });

export const UserIntegrationModel =
  mongoose.models.UserIntegration ||
  mongoose.model<UserIntegration>("UserIntegration", UserIntegrationSchema);
