import DesktopSidebar from "./components/DesktopSidebar";
import MobileNavBar from "./components/MobileNavBar";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Dasboard Navigation
    <div className="min-h-screen md:flex">
      <DesktopSidebar />

      <div className="flex min-h-screen flex-1 flex-col">
        <MobileNavBar />

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
