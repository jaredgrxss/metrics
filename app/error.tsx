"use client";

import Image from "next/image";
import Link from "next/link";

export default function ApplicationError({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 text-center text-black">
      <div className="flex max-w-md flex-col items-center">
        <Image
          src="/metrics-m.svg"
          alt="Metrics"
          width={56}
          height={56}
          priority
        />
        <p className="mt-8 text-sm font-medium uppercase tracking-[0.18em] text-black/35">
          Something went wrong
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">
          This page needs another look.
        </h1>
        <p className="mt-3 text-sm leading-6 text-black/55">
          Something interrupted the page before it could finish loading. Your
          connected data is still safe.
        </p>
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
