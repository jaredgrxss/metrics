import { generateDashboardSummary } from "@/features/dashboard/ai";
import { getDashboardSummaryInput } from "@/features/dashboard/queries";
import { getAuth } from "@/lib/auth";
import {
  addUtcDays,
  parseUtcDateParam,
  startOfUtcWeek,
} from "@/lib/date-utils";
import { headers } from "next/headers";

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

  const summaryInput = await getDashboardSummaryInput(
    session.user.id,
    weekStart,
    weekEnd,
  );
  const summary = await generateDashboardSummary(summaryInput);

  return Response.json({
    ok: true,
    summary,
  });
}
