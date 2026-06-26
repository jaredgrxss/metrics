"use client";

import { usePathname } from "next/navigation";
import { navItems } from "./nav-items";
import NavItem from "./NavItem";

type NavLinksProps = {
  onNavigate?: () => void;
};

export default function NavLinks({ onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-y-1 py-1">
      {navItems.map((item) => (
        <NavItem
          key={item.href}
          label={item.label}
          href={item.href}
          isActive={pathname === item.href}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}
