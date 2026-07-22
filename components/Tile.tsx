type TileTone = "neutral" | "green" | "amber" | "violet" | "blue";

type TileProps = {
  title: string;
  value: string;
  meta?: string;
  badge?: string;
  trend?: string;
  tone?: TileTone;
  wide?: boolean;
};

const tones: Record<TileTone, { dot: string; trend: string }> = {
  neutral: {
    dot: "bg-black/35",
    trend: "bg-black/[0.06] text-black/55",
  },
  green: {
    dot: "bg-emerald-500",
    trend: "bg-emerald-600/10 text-emerald-700",
  },
  amber: {
    dot: "bg-amber-500",
    trend: "bg-amber-600/10 text-amber-700",
  },
  violet: {
    dot: "bg-violet-500",
    trend: "bg-violet-600/10 text-violet-700",
  },
  blue: {
    dot: "bg-sky-500",
    trend: "bg-sky-600/10 text-sky-700",
  },
};

export default function Tile({
  title,
  value,
  meta,
  badge,
  trend,
  tone = "neutral",
  wide = false,
}: TileProps) {
  const styles = tones[tone];

  return (
    <article
      className={`relative min-h-34 overflow-hidden rounded-2xl border border-black/10 bg-white p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)] ${
        wide ? "col-span-2" : ""
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(255,255,255,0.9),transparent_30%),linear-gradient(135deg,rgba(23,22,20,0.035),transparent_38%)]" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <span
            className={`mt-1.5 size-1.5 shrink-0 rounded-full ${styles.dot}`}
            aria-hidden="true"
          />
          <h2 className="text-xs font-semibold leading-4 tracking-[0.01em] text-black/58">
            {title}
          </h2>
        </div>

        {badge && (
          <span className="shrink-0 rounded-full border border-black/10 bg-white/70 px-2 py-1 text-[11px] font-semibold leading-none text-black/50">
            {badge}
          </span>
        )}
      </div>

      <div className="relative mt-6">
        <p className="text-3xl font-semibold leading-none tracking-[-0.06em] text-black">
          {value}
        </p>

        {meta && <p className="mt-2 text-xs leading-5 text-black/45">{meta}</p>}

        {trend && (
          <p
            className={`mt-3 inline-flex rounded-full px-2 py-1 text-xs font-semibold leading-none ${styles.trend}`}
          >
            {trend}
          </p>
        )}
      </div>
    </article>
  );
}
