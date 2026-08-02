import requireSession from "@/features/auth/require-session";
import AppSidebar from "./components/app-sidebar";
import SidebarToggle from "./components/sidebar-toggle";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireSession();

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <main>
          <SidebarToggle />
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
