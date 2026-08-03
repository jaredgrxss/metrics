import requireSession from "@/features/auth/require-session";
import MetricRing from "@/features/dashboard/components/metric-ring";
import WeeklySelector from "@/features/dashboard/components/weekly-selector";
import Summary from "@/features/dashboard/components/summary";
import { getUserMetricsOverview } from "@/features/dashboard/queries";
import {
  addUtcDays,
  parseUtcDateParam,
  startOfUtcWeek,
} from "@/lib/date-utils";
import { Suspense } from "react";
import DashboardTiles from "@/features/dashboard/components/dashboard-tiles";
import DashboardTilesSkeleton from "@/features/dashboard/components/dashboard-tiles-skeleton";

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
    <section className="flex flex-col px-4 py-1 md:py-5">
      {/* Weekly Tab */}
      <div className="flex md:max-w-xl md:items-center">
        <div className="hidden md:flex md:flex-col">
          <h1 className="font-bold text-3xl">Dashboard</h1>
          <p className="text-black/30">A snapshot of your week so far</p>
        </div>
        <WeeklySelector selectedDate={selectedDate} />
      </div>

      <div className="md:flex md:flex-1 md:gap-x-5 md:items-center">
        {/* Overview Widgets */}
        <div className="mx-auto grid w-full max-w-md grid-cols-3 justify-items-center gap-3 pt-3 md:flex md:max-w-xl md:mx-0 md:border md:border-black/10 md:p-5 md:mt-2 md:rounded-2xl md:bg-white">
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
      </div>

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
