import type { RecurringTransactionPreview } from "@/features/dashboard/calculations/recurring";

type RecurringTransactionsTileProps = {
  total: string;
  meta: string;
  transactions: RecurringTransactionPreview[];
};

export default function RecurringTransactionsTile({
  total,
  meta,
  transactions,
}: RecurringTransactionsTileProps) {
  return (
    <article className="relative col-span-2 md:col-span-1 min-h-34 overflow-hidden rounded-2xl border border-black/10 bg-white p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(255,255,255,0.9),transparent_30%),linear-gradient(135deg,rgba(23,22,20,0.035),transparent_38%)]" />

      <div className="relative flex items-center gap-2">
        <span
          className="size-1.5 shrink-0 rounded-full bg-violet-500"
          aria-hidden="true"
        />
        <h2 className="text-sm md:text-lg font-semibold leading-5 tracking-[-0.02em] text-black/62">
          Recurring spend
        </h2>
      </div>

      <div className="relative mt-4">
        <p className="text-3xl md:text-4xl font-semibold leading-none tracking-[-0.06em] text-black">
          {total}
        </p>
        <p className="mt-2 text-xs md:text-base leading-5 text-black/45">
          {meta}
        </p>
      </div>

      <div className="relative mt-4 grid grid-cols-4 gap-2">
        {transactions.slice(0, 4).map((transaction) => (
          <div
            key={`${transaction.dateLabel}-${transaction.merchantName}`}
            className="min-h-18 rounded-2xl border border-black/[0.06] bg-black/[0.035] px-2 py-2.5"
          >
            <p className="text-[10px] md:text-[15px] font-bold leading-none text-black/40">
              {transaction.dateLabel}
            </p>
            <p className="mt-2 truncate text-xs md:text-sm font-semibold tracking-[-0.02em] text-black/66">
              {transaction.merchantName}
            </p>
            <p className="mt-1 text-[11px] md:text-[14px] font-semibold tracking-[-0.02em] text-black/46">
              {transaction.amount}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}
