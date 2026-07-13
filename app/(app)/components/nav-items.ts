export type NavItem = {
  label: string;
  href: string;
};

export const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    label: "Transactions",
    href: "/transactions",
  },
  {
    label: "Budgets",
    href: "/budgets",
  },
  {
    label: "Accounts",
    href: "/accounts",
  },
  {
    label: "Investments",
    href: "/investments",
  },
  {
    label: "Settings",
    href: "/settings",
  },
];
