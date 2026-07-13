import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 text-center">
      <div className="flex max-w-md flex-col items-center">
        <Image
          src="/metrics-m.svg"
          alt="Metrics"
          width={56}
          height={56}
          priority
        />
        <p className="mt-8 text-sm font-medium uppercase tracking-[0.18em] text-black/35">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-black">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-6 text-black/55">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/85"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
