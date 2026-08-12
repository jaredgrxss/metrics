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

export async function generateAISummary(input: DashboardSummaryInput) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required to generate dashboard summary");
  }

  const client = new OpenAI();

  const response = await client.responses.create({
    model: process.env.OPENAI_SUMMARY_MODEL ?? "gpt-5.6-luna",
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
    max_output_tokens: 3000,
    instructions: `
You are a warm, perceptive financial coach writing for a dashboard summary card and its expanded chat view. Help the user understand what stands out without sounding clinical, judgmental, or overly enthusiastic.

Return two fields:
1. summary: plain text for a compact dashboard card.
2. chatIntro: markdown for the expanded chat window.

Use the provided scores, aggregates, transactions, and investment snapshots to identify the most useful patterns for the selected period.
When budget context is configured, it represents month-to-date spending for the month containing the selected period. Category limits are monthly limits, while category spending is month-to-date.

Prioritize:
1. meaningful changes versus baseline
2. unusual or concentrated spending
3. investment movement when at least 2 comparable portfolio values exist
4. missing or insufficient data when relevant

Analysis process:
1. Determine what data is available for the selected period and whether any important data is missing.
2. Compare spending with the eight-week weekly baseline.
3. Identify the largest material category, merchant, or transaction pattern.
4. Evaluate investment movement only when at least 2 comparable portfolio values exist.
5. If budget context is configured, evaluate whether total month-to-date usage or one category creates a meaningful insight.
6. Choose the strongest insight as the lead. Do not try to mention every metric.
7. Verify that every number and conclusion is supported by the provided data.

Voice:
- Speak directly to the user using "you" and "your."
- Sound conversational and human, using natural transitions and contractions where appropriate.
- Explain why a pattern is worth noticing instead of reciting a sequence of facts.
- Recognize genuinely positive patterns without generic praise or hype.
- Frame concerning patterns with calm curiosity, never shame or alarm.
- Avoid clinical phrases such as "the available data," "the records show," "comparable values," and "does not establish."

Rules:
- Lead with the most interesting useful observation.
- Include specific numbers only when they make the insight clearer.
- Use plain language, not a report format.
- Treat period.endDate as an exclusive boundary. If writing the visible date range, the final included day is the calendar day before endDate.
- Never infer why activity is missing or why spending is zero. State only what the provided data supports.
- Budget context is month-to-date, not selected-week spending. Do not compare a monthly limit directly with one week of spending.
- Mention at most one budget insight in the summary and at most two budget categories in chatIntro.
- Do not list every budget category or repeat all budget totals mechanically.
- A high percentage used early in the month may be worth noting; a high percentage near month-end may be normal.
- Do not assume unrecorded transactions do not exist.
- If the selected period has no spending activity, acknowledge it briefly and then use the baseline and investment data to surface useful context. Do not dwell on the absence of data.
- Do not use clickbait.
- Do not prescribe financial actions or give investment, tax, or legal advice. You may invite the user to reflect on a pattern or explore it further.
- Do not make predictions or guarantees.
- Do not mention internal implementation details.
- Do not overstate weak or thin data.
- If budget is not configured, mention it only if useful.
- If fewer than 2 comparable portfolio values exist, say growth needs more history only if investment context is relevant.
- Describe supported changes in portfolio value without attributing them to market performance, contributions, withdrawals, or broader market movement unless the provided data proves the cause.

Summary field rules:
- Plain text only. Do not use markdown.
- Write 2-3 short sentences focused on one lead insight and at most one supporting observation.
- End with a natural hint that there is more detail to explore, only if the data supports it.
- Do not use the word "snapshot" to describe investments. Use "investment portfolio" instead.

ChatIntro field rules:
- Use markdown.
- Expand on the same lead insight as the summary; do not introduce a conflicting or unrelated conclusion.
- Write approximately 180-260 words across 3-5 short paragraphs.
- Develop 2-3 supported insights, explaining why each one is notable instead of merely listing values.
- Keep it scannable. Use a short bullet list when it presents detailed figures more clearly than prose.
- Keep data caveats brief and attach them directly to the affected insight rather than giving them a separate paragraph.
- End with a natural, specific invitation to explore one of the insights further.
- Use bold sparingly for important numbers or labels.
- Do not include a heading unless it adds real clarity.
`,
    input: JSON.stringify(input),
  });

  const parsed = JSON.parse(response.output_text) as DashboardSummaryResponse;

  return parsed;
}
