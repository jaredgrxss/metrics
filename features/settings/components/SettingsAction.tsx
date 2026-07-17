import { ChevronRight } from "lucide-react";
import Link from "next/link";

type SettingsActionProps = {
  title: string;
  description: string;
  href: string;
};

export default function SettingsAction({
  title,
  description,
  href,
}: SettingsActionProps) {
  const isEnabled = href.length > 0;
  const className =
    "flex w-full items-center gap-4 rounded-2xl border border-black/10 bg-white px-4 py-3 text-left shadow-sm shadow-black/[0.03] transition-colors";

  const content = (
    <>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-black">{title}</p>
        <p className="mt-0.5 text-sm leading-5 text-black/45">{description}</p>
      </div>

      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/[0.03] text-black/35">
        <ChevronRight className="size-4" />
      </div>
    </>
  );

  if (!isEnabled) {
    return (
      <div className={`${className} opacity-60`} aria-disabled="true">
        {content}
      </div>
    );
  }

  return (
    <Link href={href} className={`${className} hover:bg-black/[0.02]`}>
      {content}
    </Link>
  );
}
