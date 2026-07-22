function TileSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <article
      className={`relative min-h-34 overflow-hidden rounded-2xl border border-black/10 bg-white p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_16px_38px_rgba(0,0,0,0.06)] ${
        wide ? "col-span-2" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="size-1.5 shrink-0 rounded-full bg-gray-200" />
          <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
        </div>
        <div className="h-5 w-11 animate-pulse rounded-full bg-gray-200" />
      </div>

      <div className="mt-6">
        <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
        <div className="mt-3 h-3 w-28 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 h-6 w-16 animate-pulse rounded-full bg-gray-200" />
      </div>
    </article>
  );
}

export default function DashboardTilesSkeleton() {
  return (
    <div className="mx-auto mt-5 grid w-full max-w-md grid-cols-2 gap-3 pb-6">
      <TileSkeleton />
      <TileSkeleton />
      <TileSkeleton wide />
    </div>
  );
}
