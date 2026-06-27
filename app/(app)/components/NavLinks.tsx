"use client";

import { usePathname } from "next/navigation";
import { navItems } from "./nav-items";
import NavItem from "./NavItem";

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-y-1 py-1">
      {navItems.map((item) => (
        <NavItem
          key={item.href}
          label={item.label}
          href={item.href}
          isActive={pathname === item.href}
        />
      ))}
    </nav>
  );
}
