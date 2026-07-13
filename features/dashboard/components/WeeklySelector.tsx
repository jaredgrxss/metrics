import { startOfWeek, subWeeks, addWeeks, format, endOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

type WeeklySelectorProps = {
  selectedDate: Date;
};

export default function WeeklySelector({ selectedDate }: WeeklySelectorProps) {
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 1 });
  const previousWeek = subWeeks(weekStart, 1);
  const nextWeek = addWeeks(weekStart, 1);

  return (
    <div className="flex mx-auto p-1 items-center justify-center gap-x-4 border border-black/20 rounded-lg shadow-md">
      <Link
        href={`/dashboard?week=${format(previousWeek, "yyyy-MM-dd")}`}
        className=""
      >
        <ChevronLeft className="size-4" />
      </Link>
      <p className="font-bold">
        {format(weekStart, "MMM d")} - {format(weekEnd, "MMM d")}
      </p>
      <Link
        href={`/dashboard?week=${format(nextWeek, "yyyy-MM-dd")}`}
        className=""
      >
        <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}
