import requireSession from "@/features/auth/require-session";
import MetricRing from "@/features/dashboard/components/MetricRing";
import WeeklySelector from "@/features/dashboard/components/WeeklySelector";
import { getUserMetricsOverview } from "@/features/dashboard/queries";
import { parseISO, startOfWeek, endOfWeek } from "date-fns";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const session = await requireSession();

  const { week } = await searchParams;

  const selectedDate = week ? parseISO(week) : new Date();

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });

  const overview = await getUserMetricsOverview(
    session.user.id,
    weekStart,
    weekEnd,
  );

  return (
    <section className="flex flex-col">
      <WeeklySelector selectedDate={selectedDate} />

      {/* Overview Widgets */}
      <div className="flex flex-1">
        <MetricRing
          score={75}
          label="Spending"
          colorClassName="stroke-emerald-500"
        />
        <MetricRing
          score={50}
          label="Flow"
          colorClassName="stroke-emerald-500"
        />
        <MetricRing
          score={75}
          label="Growth"
          colorClassName="stroke-emerald-500"
        />
      </div>
    </section>
  );
}
