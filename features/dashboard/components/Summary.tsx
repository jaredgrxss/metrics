"use client";

import { formatUtcDateParam } from "@/lib/date-utils";
import { useEffect, useState } from "react";
import { Maximize2 } from "lucide-react";

type SummaryProps = {
  selectedDate: Date;
};

function SummarySkeleton() {
  return (
    <section className="mx-auto mt-6 w-full max-w-md rounded-2xl border border-black/10 bg-white p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)]">
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-11/12 animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-gray-200" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-gray-200" />
      </div>
    </section>
  );
}

export default function Summary({ selectedDate }: SummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedWeek = formatUtcDateParam(selectedDate);

  useEffect(() => {
    async function loadSummary() {
      try {
        setError(null);
        setLoading(true);
        setSummary(null);

        const res = await fetch(`/api/ai/summary?week=${selectedWeek}`);
        const data = await res.json();
        setSummary(data.summary);
      } catch (err) {
        console.error(err);
        setError("Summary data not available...");
      } finally {
        setLoading(false);
      }
    }
    loadSummary();
  }, [selectedWeek]);

  if (loading) return <SummarySkeleton />;

  if (error) {
    return (
      <section className="mx-auto mt-6 w-full max-w-md rounded-2xl border border-black/10 bg-white p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)]">
        <p className="text-sm leading-6 text-black/45">{error}</p>
      </section>
    );
  }

  return (
    <section className="relative mx-auto mt-6 w-full max-w-sm rounded-2xl border border-black/10 bg-white py-2 pl-4 pr-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)]">
      <button
        type="button"
        aria-label="Expand summary"
        className="absolute right-1 top-1 rounded-full p-1 text-black/35 transition hover:bg-black/5 hover:text-black"
      >
        <Maximize2 className="size-3" />
      </button>

      <p className="line-clamp-4 max-w-full pr-1 text-xs leading-6 text-black/65">
        {summary}
      </p>
    </section>
  );
}
