type LoadingSkeletonProps = {
  variant?: "page" | "form";
};

function Skeleton({
  className = "",
  rounded = "rounded-lg",
}: {
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-gray-200 motion-reduce:animate-none ${rounded} ${className}`}
    />
  );
}

function FormSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-10 pt-28 sm:px-6">
      <Skeleton className="mx-auto size-12" rounded="rounded-xl" />
      <Skeleton className="mx-auto mt-5 h-5 w-20" />

      <div className="mt-10 space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>

      <Skeleton className="mx-auto mt-5 h-3 w-32" />

      <div className="mt-8 flex items-center gap-3">
        <Skeleton className="h-px flex-1" rounded="rounded-none" />
        <Skeleton className="size-5" rounded="rounded-full" />
        <Skeleton className="h-px flex-1" rounded="rounded-none" />
      </div>

      <Skeleton className="mx-auto mt-8 h-4 w-36" />
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex items-center justify-between border-b border-gray-200 pb-5">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10" rounded="rounded-xl" />
          <Skeleton className="h-5 w-28" />
        </div>
        <Skeleton className="size-9" rounded="rounded-full" />
      </header>

      <main className="py-8">
        <Skeleton className="h-8 w-52 max-w-2/3" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="rounded-xl border border-gray-200 p-5">
              <Skeleton className="size-9" rounded="rounded-lg" />
              <Skeleton className="mt-5 h-4 w-24" />
              <Skeleton className="mt-3 h-7 w-32" />
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-gray-200 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-8 w-20" />
          </div>

          <div className="mt-6 space-y-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="flex items-center gap-4 border-t border-gray-100 pt-5 first:border-0 first:pt-0"
              >
                <Skeleton className="size-9 shrink-0" rounded="rounded-full" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-4 w-40 max-w-2/3" />
                  <Skeleton className="mt-2 h-3 w-64 max-w-full" />
                </div>
                <Skeleton className="hidden h-4 w-16 sm:block" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoadingSkeleton({
  variant = "page",
}: LoadingSkeletonProps) {
  return (
    <div
      className="min-h-screen w-full bg-white text-gray-950"
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading page</span>
      {variant === "form" ? <FormSkeleton /> : <PageSkeleton />}
    </div>
  );
}
