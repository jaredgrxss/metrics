"use client";

import { formatUtcDateParam } from "@/lib/date-utils";
import { useEffect, useState } from "react";
import { Maximize2 } from "lucide-react";

type SummaryProps = {
  selectedDate: Date;
};

function SummarySkeleton() {
  return (
    <section className="mx-auto mt-6 w-full max-w-md rounded-xl border border-black/10 bg-white p-4">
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

        // const res = await fetch(`/api/ai/summary?week=${selectedWeek}`);
        // const data = await res.json();
        // setSummary(data.summary);
        setSummary(
          "No spending was recorded in the selected week (Jul 19–26), versus a baseline weekly average of about $666 and total baseline period spending of $5,332. The baseline activity was concentrated in Food & Drink (~$1,824), General Merchandise (~$1,154), Entertainment (~$535), Transportation (~$465), with travel (~$373) and rent/utilities (~$371) also present. That baseline total is inflated by several large transfer and loan-payment entries across June–July, so routine spending is lower than the raw total suggests. Investment data includes a single 7/17 snapshot showing the 401(k) Vanguard Target Retirement 2065 valued at roughly $71,886, so there’s no multi-point trend to report.",
        );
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
      <section className="mx-auto mt-6 w-full max-w-md rounded-xl border border-black/10 bg-white p-4">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-black/35">
          Summary
        </p>
        <p className="mt-3 text-sm leading-6 text-black/45">{error}</p>
      </section>
    );
  }

  return (
    <section className="relative mx-auto mt-6 w-full max-w-sm rounded-xl border border-black/10 shadow-md p-4 pr-10">
      <button
        type="button"
        aria-label="Expand summary"
        className="absolute right-3 top-3 rounded-full p-1 text-black/35 transition hover:bg-black/5 hover:text-black"
      >
        <Maximize2 className="size-3" />
      </button>

      <p className="line-clamp-3 max-w-full pr-1 text-sm leading-6 text-black/65">
        {summary}
      </p>
    </section>
  );
}
