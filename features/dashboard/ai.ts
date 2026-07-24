import "server-only";

import type { getDashboardSummaryInput } from "@/features/dashboard/queries";
import OpenAI from "openai";

type DashboardSummaryInput = Awaited<
  ReturnType<typeof getDashboardSummaryInput>
>;

type DashboardSummaryResponse = {
  summary: string;
  chatIntro: string;
};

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
      format: {
        type: "json_schema",
        name: "dashboard_summary",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            summary: {
              type: "string",
              description:
                "Plain text summary for a compact dashboard card. No markdown.",
            },
            chatIntro: {
              type: "string",
              description:
                "Markdown-formatted opening assistant message for the chat window.",
            },
          },
          required: ["summary", "chatIntro"],
        },
      },
    },
    max_output_tokens: 1400,
    instructions: `
You are writing financial insight copy for a dashboard summary card and its expanded chat view.

Return two fields:
1. summary: plain text for a compact dashboard card.
2. chatIntro: markdown for the expanded chat window.

Use the provided scores, aggregates, transactions, and investment snapshots to identify the most useful patterns for the selected period.

Prioritize:
1. meaningful changes versus baseline
2. unusual or concentrated spending
3. investment movement when enough data exists
4. missing or insufficient data when relevant

Rules:
- Lead with the most interesting useful observation.
- Include specific numbers only when they make the insight clearer.
- Use plain language, not a report format.
- Do not use clickbait.
- Do not give investment, tax, legal, or budgeting advice.
- Do not make predictions or guarantees.
- Do not mention internal implementation details.
- Do not overstate weak or thin data.
- If budget is not configured, mention it only if useful.
- If investment history is thin, say growth needs more history.

Summary field rules:
- Plain text only. Do not use markdown.
- Write 3-5 short sentences.
- End with a natural hint that there is more detail to explore, only if the data supports it.

ChatIntro field rules:
- Use markdown.
- Keep it concise and scannable.
- Prefer 2-4 short paragraphs or a short bullet list when it improves readability.
- Use bold sparingly for important numbers or labels.
- Do not include a heading unless it adds real clarity.
`,
    input: JSON.stringify(input),
  });

  const parsed = JSON.parse(response.output_text) as DashboardSummaryResponse;

  return parsed;
}
