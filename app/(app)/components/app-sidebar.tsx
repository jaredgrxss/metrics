"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  ChartNoAxesCombined,
  CreditCard,
  Landmark,
  LayoutDashboard,
  PiggyBank,
} from "lucide-react";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = {
  overview: [
    {
      to: "/dashboard",
      name: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      to: "/transactions",
      name: "Transactions",
      icon: CreditCard,
    },
    {
      to: "/budgets",
      name: "Budgets",
      icon: PiggyBank,
    },
  ],
  portfolio: [
    {
      to: "/investments",
      name: "Investments",
      icon: ChartNoAxesCombined,
    },
    {
      to: "/accounts",
      name: "Accounts",
      icon: Landmark,
    },
  ],
};

export default function AppSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { signOut, isSignOutLoading } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader>
        <h1 className="p-2 font-semibold text-xl">Metrics</h1>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-base">Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="">
              {navigationItems.overview.map((navItem) => {
                const Icon = navItem.icon;
                return (
                  <SidebarMenuItem key={navItem.to}>
                    <SidebarMenuButton
                      size="lg"
                      className="gap-3 px-3 text-base text-black/45 [&_svg]:size-5"
                      render={
                        <Link
                          href={navItem.to}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      isActive={pathname === navItem.to}
                      tooltip={navItem.name}
                    >
                      <Icon />
                      <span>{navItem.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-base">Portfolio</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.portfolio.map((navItem) => {
                const Icon = navItem.icon;
                return (
                  <SidebarMenuItem key={navItem.to}>
                    <SidebarMenuButton
                      size="lg"
                      className="gap-3 px-3 text-base text-black/45 [&_svg]:size-5"
                      render={
                        <Link
                          href={navItem.to}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      isActive={pathname === navItem.to}
                      tooltip={navItem.name}
                    >
                      <Icon />
                      <span>{navItem.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <Separator />
      <SidebarFooter>
        <div className="flex flex-col gap-2">
          <Button
            nativeButton={false}
            variant="secondary"
            render={
              <Link href="/settings" onClick={() => setOpenMobile(false)} />
            }
          >
            Settings
          </Button>

          <Button
            nativeButton={false}
            variant="secondary"
            render={<a href="mailto:feedback@metrics.com" />}
          >
            Send Feedback
          </Button>

          <Button
            className="cursor-pointer"
            variant="secondary"
            onClick={signOut}
            disabled={isSignOutLoading}
          >
            {isSignOutLoading ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
