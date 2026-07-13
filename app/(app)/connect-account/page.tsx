import requireSession from "@/features/auth/require-session";
import { FinancialAccountConnect } from "@/features/integrations/components/FinancialAccountConnect";
import { createPlaidLinkToken } from "@/lib/plaid";

export default async function ConnectAccountPage() {
  const session = await requireSession();

  let linkToken;

  try {
    linkToken = await createPlaidLinkToken(session.user.id);
  } catch (err) {
    console.error(err);
    linkToken = null;
  }

  return <FinancialAccountConnect linkToken={linkToken} />;
}
