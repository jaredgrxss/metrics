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
  const tiles = await getDashboardTiles(userId, startDate, endDate);
  return (
    <div className="mx-auto mt-5 grid w-full max-w-md grid-cols-2 gap-3 pb-6">
      {tiles.map((tile) => (
        <Tile
          key={tile.id}
          title={tile.title}
          value={tile.value}
          meta={tile.meta}
          trend={tile.trend}
          tone={tile.tone}
          wide={tile.wide}
        />
      ))}
    </div>
  );
}
