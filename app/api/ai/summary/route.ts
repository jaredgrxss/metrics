import { generateAISummary } from "@/features/dashboard/ai";
import { getDashboardSummaryInput } from "@/features/dashboard/queries";
import { getAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ChatModel } from "@/lib/db/models/chats";
import {
  addUtcDays,
  parseUtcDateParam,
  startOfUtcDay,
  startOfUtcWeek,
} from "@/lib/date-utils";
import { headers } from "next/headers";

type SummaryChatMessage = {
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
};

function inCurrentWeek(start: Date) {
  const currentWeekStart = startOfUtcWeek(new Date());
  return start.getTime() === currentWeekStart.getTime();
}

function generatedToday(date: Date) {
  const todayStart = startOfUtcDay(new Date());
  const tomorrowStart = addUtcDays(todayStart, 1);

  return date >= todayStart && date < tomorrowStart;
}

function serializeChat(chat: {
  _id: unknown;
  summary: string;
  messages: SummaryChatMessage[];
}) {
  return {
    id: String(chat._id),
    summary: chat.summary,
    messages: chat.messages.map((message) => ({
      role: message.role,
      content: message.content,
      createdAt: new Date(message.createdAt).toISOString(),
    })),
  };
}

export async function GET(request: Request) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return Response.json(
      { ok: false, message: "You must be signed in" },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(request.url);
  const selectedDate = parseUtcDateParam(searchParams.get("week") ?? undefined);
  const weekStart = startOfUtcWeek(selectedDate);
  const weekEnd = addUtcDays(weekStart, 7);

  await connectDB();

  const existingChat = await ChatModel.findOne({
    userId: session.user.id,
    startDate: weekStart,
    endDate: weekEnd,
  }).lean();

  if (
    existingChat &&
    (!inCurrentWeek(weekStart) || generatedToday(existingChat.updatedAt))
  ) {
    return Response.json({
      ok: true,
      chat: serializeChat(existingChat),
      cached: true,
    });
  }

  const summaryInput = await getDashboardSummaryInput(
    session.user.id,
    weekStart,
    weekEnd,
  );
  const { summary, chatIntro } = await generateAISummary(summaryInput);

  const chat =
    inCurrentWeek(weekStart) && existingChat
      ? await ChatModel.findOneAndUpdate(
          {
            userId: session.user.id,
            startDate: weekStart,
            endDate: weekEnd,
          },
          {
            $set: {
              summary,
              messages: [
                {
                  role: "assistant",
                  content: chatIntro,
                  createdAt: new Date(),
                },
              ],
            },
          },
          {
            new: true,
            runValidators: true,
          },
        )
      : await ChatModel.create({
          userId: session.user.id,
          startDate: weekStart,
          endDate: weekEnd,
          summary,
          messages: [
            {
              role: "assistant",
              content: chatIntro,
              createdAt: new Date(),
            },
          ],
        });

  return Response.json({
    ok: true,
    chat: serializeChat(chat),
    cached: false,
  });
}
