import { getAuth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/dashboard");
  }

  return (
    <>
      <main className="text-center">
        <h1 className="text-5xl font-bold">Landing Page Coming Soon</h1>
      </main>
    </>
  );
}
