"use client";

type TransactionsErrorProps = {
  reset: () => void;
};

export default function TransactionsError({ reset }: TransactionsErrorProps) {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-black/10 bg-white p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_24px_70px_rgba(0,0,0,0.08)] md:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-300 via-black/10 to-emerald-300" />

        <div className="mb-7 flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-black/10 bg-black/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            <div className="w-7 space-y-1.5">
              <span className="block h-1.5 rounded-full bg-black/55" />
              <span className="block h-1.5 rounded-full bg-black/20" />
              <span className="block h-1.5 rounded-full bg-sky-500" />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/35">
              Transactions paused
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-[-0.05em] text-black md:text-3xl">
              The ledger missed a beat.
            </h1>
          </div>
        </div>

        <div className="mb-7 space-y-2 rounded-2xl border border-black/[0.07] bg-black/[0.025] p-3">
          {["Coffee", "Transfer", "Groceries"].map((label, index) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-[0_1px_0_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`size-1.5 rounded-full ${
                    index === 0
                      ? "bg-sky-500"
                      : index === 1
                        ? "bg-black/25"
                        : "bg-emerald-500"
                  }`}
                />
                <span className="text-sm font-semibold tracking-[-0.02em] text-black/58">
                  {label}
                </span>
              </div>
              <span className="h-3 w-12 rounded-full bg-black/10" />
            </div>
          ))}
        </div>

        <p className="max-w-md text-sm font-medium leading-6 tracking-[-0.02em] text-black/55">
          Transactions could not finish loading. Try again to reload the latest
          settled activity from your connected accounts.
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
            href="/dashboard"
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-black/55 transition hover:bg-black/[0.04] hover:text-black"
          >
            Back to dashboard
          </a>
        </div>
      </div>
    </section>
  );
}
