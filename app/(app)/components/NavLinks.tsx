import { navItems } from "./nav-items";
import NavItem from "./NavItem";

export default function NavLinks() {
  return (
    <nav>
      {navItems.map((item) => (
        <NavItem key={item.href} label={item.label} href={item.href} />
      ))}
    </nav>
  );
}
