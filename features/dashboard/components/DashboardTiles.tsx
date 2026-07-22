import Tile from "@/components/Tile";
import { getDashboardTiles } from "@/features/dashboard/queries";

type DashboardTilesProps = {
  userId: string;
  startDate: Date;
  endDate: Date;
};

export default async function DashboardTiles({
  userId,
  startDate,
  endDate,
}: DashboardTilesProps) {
  const titles = getDashboardTiles(userId, startDate, endDate);
  return (
    <div className="mx-auto mt-5 grid w-full max-w-md grid-cols-2 gap-3 pb-6">
      <Tile
        title="Weekly spend"
        value="$486"
        meta="$129 below average"
        badge="Week"
        trend="↓ 21%"
        tone="green"
      />
      <Tile
        title="Largest category"
        value="$214"
        meta="44% of spending"
        badge="Food"
        trend="12 transactions"
      />
      <Tile
        title="Daily spend pattern"
        value="$184"
        meta="Highest day this week was Wednesday"
        badge="7 days"
        trend="Avg $69/day"
        wide
      />
    </div>
  );
}
