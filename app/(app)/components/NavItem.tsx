import Link from "next/link";
import type { NavItem as NavItemType } from "./nav-items";

export default function NavItem({ label, href }: NavItemType) {
  return (
    <Link href={href} className="rounded-lg px-3 py-2 text-sm">
      {label}
    </Link>
  );
}
