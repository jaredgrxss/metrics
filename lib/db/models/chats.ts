import mongoose from "mongoose";

const { Schema } = mongoose;

export const CHAT_MESSAGE_ROLES = ["user", "assistant"] as const;

export type ChatMessageRole = (typeof CHAT_MESSAGE_ROLES)[number];

export type ChatMessage = {
  role: ChatMessageRole;
  content: string;
  createdAt: Date;
};

export type Chat = {
  userId: string;
  startDate: Date;
  endDate: Date;
  summary: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
};

const ChatSchema = new Schema<Chat>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
      index: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    messages: {
      type: [
        {
          role: {
            type: String,
            enum: CHAT_MESSAGE_ROLES,
            required: true,
          },
          content: {
            type: String,
            required: true,
          },
          createdAt: {
            type: Date,
            default: Date.now,
            required: true,
          },
        },
      ],
      default: [],
    },
  },
  {
    collection: "chats",
    timestamps: true,
  },
);

ChatSchema.index({ userId: 1, startDate: 1, endDate: 1 }, { unique: true });

export const ChatModel =
  mongoose.models.Chat || mongoose.model<Chat>("Chat", ChatSchema);
