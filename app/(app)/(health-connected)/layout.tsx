import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { UserIntegrationModel } from "@/lib/db/models/user_integrations";

export const dynamic = "force-dynamic";

export default async function HealthConnectedLayout({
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

  await connectDB();

  const integration = await UserIntegrationModel.exists({
    userId: session.user.id,
    provider: "google_health",
    status: "connected",
  });

  if (!integration) {
    redirect("/connect-health");
  }

  return children;
}
