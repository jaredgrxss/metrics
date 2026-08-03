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
    from: "#6fd8af",
    via: "#22b98e",
    to: "#11956f",
  },
  sky: {
    from: "#8bd4f5",
    via: "#32a8df",
    to: "#167fb3",
  },
  violet: {
    from: "#d2b6ff",
    via: "#9b7ae8",
    to: "#7657d9",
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
      <div className="relative size-28 md:size-35 rounded-full drop-shadow-[0_14px_26px_rgba(42,36,28,0.10)]">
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
              <stop offset="0%" stopColor={gradient.from} />
              <stop offset="52%" stopColor={gradient.via} />
              <stop offset="100%" stopColor={gradient.to} />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="60"
            r={radius}
            strokeWidth="9"
            className="fill-none stroke-black/10"
          />
          {hasScore && (
            <motion.circle
              cx="60"
              cy="60"
              r={radius}
              strokeWidth="9"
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
          <div className="flex size-[4.6rem] md:size-[5rem] flex-col items-center justify-center rounded-full bg-white shadow-[inset_0_1px_0_rgba(255,255,255,1),0_0_0_1px_rgba(23,22,20,0.06),0_8px_24px_rgba(42,36,28,0.08)] md:size-[4.9rem]">
            <p className="text-2xl font-semibold tracking-[-0.04em] text-black md:text-3xl">
              {hasScore ? normalizedScore : "--"}
            </p>
            {hasScore && (
              <p className="-mt-1 text-xs font-medium text-black/35">%</p>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm font-semibold tracking-[-0.02em] text-black md:text-base">
        {label}
      </p>
    </div>
  );
}
