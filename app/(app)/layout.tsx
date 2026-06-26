import DesktopSidebar from "./components/DesktopSidebar";
import MobileNavBar from "./components/MobileNavBar";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen md:flex">
      <DesktopSidebar />

      <div className="relative flex h-screen flex-1 flex-col overflow-hidden">
        <MobileNavBar />

        <main className="flex-1 overflow-y-auto p-2">{children}</main>
      </div>
    </div>
  );
}
