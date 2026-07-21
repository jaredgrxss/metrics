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
    reasoning: {
      effort: "low",
    },
    text: {
      verbosity: "medium",
    },
    max_output_tokens: 700,
    instructions: `
You are writing a compact financial insight teaser for a dashboard card.

The goal is to surface one or two meaningful observations that make the user want to open the card for more detail.

Use the provided scores, aggregates, transactions, and investment snapshots to identify the most useful patterns for the selected period.

Prioritize:
1. meaningful changes versus baseline
2. unusual or concentrated spending
3. investment movement when enough data exists
4. missing or insufficient data when relevant

Rules:
- Write 3-5 short sentences.
- Lead with the most interesting useful observation.
- Include specific numbers only when they make the insight clearer.
- End with a natural hint that there is more detail to explore, only if the data supports it.
- Use plain language, not a report format.
- Do not use clickbait.
- Do not give investment, tax, legal, or budgeting advice.
- Do not make predictions or guarantees.
- Do not mention internal implementation details.
- Do not overstate weak or thin data.
- If budget is not configured, mention it only if useful.
- If investment history is thin, say growth needs more history.
`,
    input: JSON.stringify(input),
  });

  return response.output_text;
}
