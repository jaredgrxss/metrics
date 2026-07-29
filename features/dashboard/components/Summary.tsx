"use client";

import {
  addUtcDays,
  formatUtcDateParam,
  formatUtcMonthDay,
  startOfUtcWeek,
} from "@/lib/date-utils";
import { useEffect, useState } from "react";
import { Maximize2 } from "lucide-react";
import ChatWindow from "./ChatWindow";
import type { ChatWindowMessage } from "./ChatWindow";

type SummaryProps = {
  selectedDate: Date;
};

type DashboardChat = {
  id: string;
  summary: string;
  messages: ChatWindowMessage[];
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
  const [chat, setChat] = useState<DashboardChat | null>(null);
  const [chatWindowOpen, setChatWindowOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedWeek = formatUtcDateParam(selectedDate);
  const weekStart = startOfUtcWeek(selectedDate);
  const weekEnd = addUtcDays(weekStart, 6);
  const periodLabel = `${formatUtcMonthDay(weekStart)} - ${formatUtcMonthDay(weekEnd)}`;

  useEffect(() => {
    async function loadSummary() {
      try {
        setError(null);
        setLoading(true);
        setChat(null);

        const res = await fetch(`/api/ai/summary?week=${selectedWeek}`);
        if (!res.ok) {
          throw new Error("Failed to load summary chat");
        }

        const data = (await res.json()) as { chat: DashboardChat };
        setChat(data.chat);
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
    <section className="relative mx-auto md:mx-none mt-6 md:mt-2 w-full max-w-sm md:max-w-none rounded-2xl border border-black/10 bg-white py-2 pl-4 pr-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)]">
      <button
        type="button"
        aria-label="Expand summary"
        onClick={() => setChatWindowOpen(true)}
        className="absolute right-1 top-1 rounded-full p-1 text-black/35 transition hover:bg-black/5 hover:text-black"
      >
        <Maximize2 className="size-3" />
      </button>

      <p className="line-clamp-4 max-w-full pr-1 text-xs md:text-lg md:line-clamp-8 leading-6 text-black/65">
        {chat?.summary}
      </p>

      {chatWindowOpen && chat && (
        <ChatWindow
          chatId={chat.id}
          messages={chat.messages}
          periodLabel={periodLabel}
          onClose={() => setChatWindowOpen(false)}
        />
      )}
    </section>
  );
}
