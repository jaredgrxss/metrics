import requireSession from "@/features/auth/require-session";
import { FinancialAccountConnect } from "@/features/integrations/components/financial-account-connect";
import { createPlaidLinkToken, getPlaidLinkType } from "@/lib/plaid";

export default async function ConnectAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const session = await requireSession();
  const { type } = await searchParams;
  const linkType = getPlaidLinkType(type);

  let linkToken;

  try {
    linkToken = await createPlaidLinkToken(session.user.id, linkType);
  } catch (err) {
    console.error(err);
    linkToken = null;
  }

  return <FinancialAccountConnect linkToken={linkToken} linkType={linkType} />;
}
