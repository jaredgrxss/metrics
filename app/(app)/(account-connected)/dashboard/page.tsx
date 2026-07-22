import requireSession from "@/features/auth/require-session";
import MetricRing from "@/features/dashboard/components/MetricRing";
import WeeklySelector from "@/features/dashboard/components/WeeklySelector";
import Summary from "@/features/dashboard/components/Summary";
import { getUserMetricsOverview } from "@/features/dashboard/queries";
import {
  addUtcDays,
  parseUtcDateParam,
  startOfUtcWeek,
} from "@/lib/date-utils";
import { Suspense } from "react";
import DashboardTiles from "@/features/dashboard/components/DashboardTiles";
import DashboardTilesSkeleton from "@/features/dashboard/components/DashboardTilesSkeleton";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const session = await requireSession();

  const { week } = await searchParams;

  const selectedDate = parseUtcDateParam(week);
  const weekStart = startOfUtcWeek(selectedDate);
  const weekEnd = addUtcDays(weekStart, 7);

  const overview = await getUserMetricsOverview(
    session.user.id,
    weekStart,
    weekEnd,
  );

  return (
    <section className="flex flex-col px-4 py-1">
      {/* Weekly Tab */}
      <WeeklySelector selectedDate={selectedDate} />

      {/* Overview Widgets */}
      <div className="mx-auto grid w-full max-w-md grid-cols-3 justify-items-center gap-3 pt-3">
        {Object.values(overview).map((metric) => (
          <MetricRing
            key={metric.label}
            score={metric.score}
            label={metric.label}
            tone={metric.tone}
          />
        ))}
      </div>

      {/* AI Summary of Data */}
      <Summary selectedDate={selectedDate} />

      <Suspense fallback={<DashboardTilesSkeleton />}>
        <DashboardTiles
          userId={session.user.id}
          startDate={weekStart}
          endDate={weekEnd}
        />
      </Suspense>
    </section>
  );
}
