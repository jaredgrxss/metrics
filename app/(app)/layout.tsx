import DesktopSidebar from "./components/DesktopSidebar";
import MobileNavBar from "./components/MobileNavBar";
import requireSession from "@/features/auth/require-session";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireSession();

  return (
    <div className="min-h-screen md:flex">
      <DesktopSidebar />

      <div className="relative flex h-screen flex-1 flex-col overflow-hidden">
        <MobileNavBar />

        <main className="flex-1 overflow-y-auto px-1">{children}</main>
      </div>
    </div>
  );
}
