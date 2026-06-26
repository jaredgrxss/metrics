import Image from "next/image";
import NavLinks from "./NavLinks";

export default function DesktopSidebar() {
  return (
    <aside className="hidden md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col border-r border-black/10 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-black/10 px-5">
        <Image
          src="/metrics-m.svg"
          alt="Metrics"
          width={36}
          height={36}
          priority
        />
        <div>
          <p className="text-sm font-semibold tracking-tight text-black">
            Metrics
          </p>
          <p className="text-xs text-black/40">Performance dashboard</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 py-5">
        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-[0.16em] text-black/35">
          Menu
        </p>
        <NavLinks />
      </div>

      <div className="border-t border-black/10 p-4">
        <div className="flex flex-col gap-1 cursor-pointer">
          <a
            href="mailto:feedback@metrics.com"
            className="rounded-lg px-3 py-2 text-sm text-black/60 transition-colors hover:bg-black/[0.03] hover:text-black"
          >
            Send feedback
          </a>
          <button
            type="button"
            className="rounded-lg px-3 py-2 text-left text-sm text-black/60 transition-colors hover:bg-black/[0.03] hover:text-black"
          >
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
}
