import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";

export const dynamic = "force-dynamic";

export default async function AccountConnectedLayout({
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

  const integration = await PlaidIntegrationModel.exists({
    userId: session.user.id,
    status: "connected",
  });

  if (!integration) {
    redirect("/connect-account");
  }

  return children;
}
