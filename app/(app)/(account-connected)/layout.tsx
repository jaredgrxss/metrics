import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { PlaidIntegrationModel } from "@/lib/db/models/plaid_integrations";
import requireSession from "@/features/auth/require-session";

export const dynamic = "force-dynamic";

export default async function AccountConnectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireSession();

  await connectDB();

  const integration = await PlaidIntegrationModel.exists({
    userId: session.user.id,
    status: "connected",
  });

  if (!integration) {
    redirect("/connect-account?type=transactions");
  }

  return children;
}
