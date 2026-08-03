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
    <div className="mx-auto md:h-10 flex items-center justify-center gap-x-2 rounded-xl border border-black/10 bg-white px-1 py-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_10px_24px_rgba(0,0,0,0.055)]">
      <Link
        href={`/dashboard?week=${formatUtcDateParam(previousWeek)}`}
        className="flex size-7 items-center justify-center rounded-full text-black/65 transition-colors hover:bg-black/[0.04] hover:text-black"
      >
        <ChevronLeft className="size-3.5" />
      </Link>
      <p className="min-w-30 text-center text-[13px] font-semibold tracking-[-0.02em] text-black">
        {formatUtcMonthDay(weekStart)} - {formatUtcMonthDay(weekEnd)}
      </p>
      {isCurrentWeek ? (
        <span
          aria-disabled="true"
          className="flex size-7 cursor-not-allowed items-center justify-center rounded-full text-black/20"
        >
          <ChevronRight className="size-3.5" />
        </span>
      ) : (
        <Link
          href={`/dashboard?week=${formatUtcDateParam(nextWeek)}`}
          aria-label="Next week"
          className="flex size-7 items-center justify-center rounded-full text-black/65 transition-colors hover:bg-black/[0.04] hover:text-black"
        >
          <ChevronRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}
