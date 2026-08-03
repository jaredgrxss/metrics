import requireSession from "@/features/auth/require-session";
import InvestmentsChart from "@/features/investments/components/investments-chart";
import { fetchInvestmentData } from "@/features/investments/queries";

export default async function InvestmentsPage() {
  const session = await requireSession();

  const data = await fetchInvestmentData(session.user.id);
  return (
    <section className="flex flex-col my-5 mx-2 gap-y-5">
      <div>
        <h1 className="font-bold text-xl">Investments</h1>
        <p className="text-black/30 text-xs">
          Measure your portfolio performance
        </p>
      </div>

      <InvestmentsChart data={data} />
    </section>
  );
}
