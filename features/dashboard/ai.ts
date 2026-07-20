import "server-only";

import type { getDashboardSummaryInput } from "@/features/dashboard/queries";
import OpenAI from "openai";

type DashboardSummaryInput = Awaited<
  ReturnType<typeof getDashboardSummaryInput>
>;

export async function generateDashboardSummary(input: DashboardSummaryInput) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required to generate dashboard summary");
  }

  const client = new OpenAI();

  const response = await client.responses.create({
    model: process.env.OPENAI_SUMMARY_MODEL ?? "gpt-5-mini",
    instructions:
      "You are a concise financial dashboard analyst. Write a helpful, human summary of the user's selected period. Focus on meaningful patterns, changes from baseline, unusual spending, and investment movement. Do not give financial advice, predictions, or guarantees. If data is thin, say so plainly. Keep the summary to 3-5 short sentences.",
    input: JSON.stringify(input),
  });

  return response.output_text;
}
