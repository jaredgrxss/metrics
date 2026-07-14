"use client";

import { useId } from "react";
import { motion } from "motion/react";

export type MetricRingTone = "emerald" | "sky" | "violet";

type MetricRingProps = {
  score: number | null;
  label: string;
  tone: MetricRingTone;
};

const gradients = {
  emerald: {
    from: "#34d399",
    via: "#10b981",
    to: "#059669",
  },
  sky: {
    from: "#38bdf8",
    via: "#0ea5e9",
    to: "#0284c7",
  },
  violet: {
    from: "#a78bfa",
    via: "#8b5cf6",
    to: "#7c3aed",
  },
};

export default function MetricRing({ label, score, tone }: MetricRingProps) {
  const gradientId = useId();
  const gradient = gradients[tone];
  const hasScore = typeof score === "number";
  const normalizedScore = hasScore
    ? Math.min(100, Math.max(0, Math.round(score)))
    : 0;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - normalizedScore / 100);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="relative size-28 rounded-full bg-linear-to-b from-white to-black/[0.04] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-10px_18px_rgba(0,0,0,0.04),0_16px_30px_rgba(0,0,0,0.12)] md:size-32">
        <div className="absolute inset-2 rounded-full bg-linear-to-b from-black/[0.04] to-white shadow-[inset_0_2px_6px_rgba(0,0,0,0.12)]" />
        <svg
          viewBox="0 0 120 120"
          className="relative size-full -rotate-90"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="60"
              y1="0"
              x2="60"
              y2="120"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={gradient.to} />
              <stop offset="52%" stopColor={gradient.via} />
              <stop offset="100%" stopColor={gradient.from} />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="60"
            r={radius}
            strokeWidth="8"
            className="fill-none stroke-black/12"
          />
          <circle
            cx="60"
            cy="60"
            r={radius - 8}
            strokeWidth="1"
            className="fill-none stroke-white"
          />
          {hasScore && (
            <motion.circle
              cx="60"
              cy="60"
              r={radius}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: strokeOffset }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="fill-none"
              stroke={`url(#${gradientId})`}
            />
          )}
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex size-[4.7rem] flex-col items-center justify-center rounded-full bg-linear-to-b from-white to-black/[0.02] shadow-[inset_0_2px_5px_rgba(0,0,0,0.12),0_1px_0_rgba(255,255,255,0.95)] md:size-20">
            <p className="text-2xl font-semibold tracking-tight text-black md:text-3xl">
              {hasScore ? normalizedScore : "--"}
            </p>
            {hasScore && (
              <p className="-mt-1 text-xs font-medium text-black/35">%</p>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm font-semibold text-black md:text-base">
        {label}
      </p>
    </div>
  );
}
