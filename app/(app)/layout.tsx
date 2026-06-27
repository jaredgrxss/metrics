import DesktopSidebar from "./components/DesktopSidebar";
import MobileNavBar from "./components/MobileNavBar";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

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
