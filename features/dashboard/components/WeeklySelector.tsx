import {
  addUtcDays,
  formatUtcDateParam,
  formatUtcMonthDay,
  startOfUtcWeek,
} from "@/lib/date-utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type WeeklySelectorProps = {
  selectedDate: Date;
};

export default function WeeklySelector({ selectedDate }: WeeklySelectorProps) {
  const weekStart = startOfUtcWeek(selectedDate);
  const weekEnd = addUtcDays(weekStart, 6);
  const previousWeek = addUtcDays(weekStart, -7);
  const nextWeek = addUtcDays(weekStart, 7);
  const currentWeekStart = startOfUtcWeek(new Date());
  const isCurrentWeek =
    formatUtcDateParam(weekStart) === formatUtcDateParam(currentWeekStart);

  return (
    <div className="flex mx-auto p-1 items-center justify-center gap-x-4 border border-black/10 rounded-lg shadow-md">
      <Link
        href={`/dashboard?week=${formatUtcDateParam(previousWeek)}`}
        className=""
      >
        <ChevronLeft className="size-4" />
      </Link>
      <p className="font-bold">
        {formatUtcMonthDay(weekStart)} - {formatUtcMonthDay(weekEnd)}
      </p>
      {isCurrentWeek ? (
        <span aria-disabled="true" className="cursor-not-allowed text-black/20">
          <ChevronRight className="size-4" />
        </span>
      ) : (
        <Link
          href={`/dashboard?week=${formatUtcDateParam(nextWeek)}`}
          aria-label="Next week"
          className=""
        >
          <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
