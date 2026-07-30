"use client";

type DashboardErrorProps = {
  reset: () => void;
};

export default function DashboardError({ reset }: DashboardErrorProps) {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-black/10 bg-white p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_24px_70px_rgba(0,0,0,0.08)] md:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-300 via-black/10 to-violet-300" />

        <div className="mb-7 flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-black/10 bg-black/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <div className="flex items-end gap-1">
              <span className="h-4 w-1.5 rounded-full bg-emerald-500" />
              <span className="h-7 w-1.5 rounded-full bg-black/20" />
              <span className="h-5 w-1.5 rounded-full bg-violet-500" />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/35">
              Dashboard paused
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.05em] text-black md:text-3xl">
              The week needs a quick refresh.
            </h1>
          </div>
        </div>

        <div className="mb-7 grid grid-cols-3 gap-3">
          {["Spending", "Budget", "Growth"].map((label, index) => (
            <div
              key={label}
              className="rounded-2xl border border-black/[0.07] bg-black/[0.025] px-3 py-4 text-center"
            >
              <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full border-[6px] border-black/10">
                <span
                  className={`size-2 rounded-full ${
                    index === 0
                      ? "bg-emerald-500"
                      : index === 1
                        ? "bg-black/30"
                        : "bg-violet-500"
                  }`}
                />
              </div>
              <p className="text-xs font-semibold tracking-[-0.02em] text-black/50">
                {label}
              </p>
            </div>
          ))}
        </div>

        <p className="max-w-md text-sm font-medium leading-6 tracking-[-0.02em] text-black/55">
          Metrics could not finish loading. Your account data is still safe, but
          this view needs another pass before the rings and tiles can render.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-black/85"
          >
            Try again
          </button>
          <a
            href="/settings"
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-black/55 transition hover:bg-black/[0.04] hover:text-black"
          >
            Check connections
          </a>
        </div>
      </div>
    </section>
  );
}
