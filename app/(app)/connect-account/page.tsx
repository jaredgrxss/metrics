import { FinancialAccountConnect } from "@/features/integrations/components/FinancialAccountConnect";
import { getAuth } from "@/lib/auth";
import { createPlaidLinkToken } from "@/lib/plaid";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function ConnectAccountPage() {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  let linkToken;

  try {
    linkToken = await createPlaidLinkToken(session.user.id);
  } catch (err) {
    console.error(err);
    linkToken = null;
  }

  return <FinancialAccountConnect linkToken={linkToken} />;
}
