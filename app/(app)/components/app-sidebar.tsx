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

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = {
  overview: [
    {
      to: "/dashboard",
      name: "Dashboard",
    },
    {
      to: "/transactions",
      name: "Transactions",
    },
    {
      to: "/budgets",
      name: "Budgets",
    },
  ],
  portfolio: [
    {
      to: "/investments",
      name: "Investments",
    },
    {
      to: "/accounts",
      name: "Accounts",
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
            <SidebarMenu>
              {navigationItems.overview.map((navItem) => (
                <SidebarMenuItem key={navItem.to}>
                  <SidebarMenuButton
                    render={
                      <Link
                        href={navItem.to}
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                    isActive={pathname === navItem.to}
                    tooltip={navItem.name}
                  >
                    <span>{navItem.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-base">Portfolio</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.portfolio.map((navItem) => (
                <SidebarMenuItem key={navItem.to}>
                  <SidebarMenuButton
                    render={
                      <Link
                        href={navItem.to}
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                    isActive={pathname === navItem.to}
                    tooltip={navItem.name}
                  >
                    <span>{navItem.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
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
