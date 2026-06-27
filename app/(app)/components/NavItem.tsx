import Link from "next/link";
import type { NavItem as NavItemType } from "./nav-items";

type NavItemProps = NavItemType & {
  isActive?: boolean;
};

export default function NavItem({
  label,
  href,
  isActive = false,
}: NavItemProps) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`rounded-lg px-3 py-2 text-base transition-colors ${
        isActive
          ? "bg-blue-50 text-blue-800"
          : "text-black/70 hover:bg-black/[0.03] hover:text-black"
      }`}
    >
      {label}
    </Link>
  );
}
