import Tile from "@/components/Tile";
import {
  getDashboardTiles,
  getRecurringTransactionsTile,
} from "@/features/dashboard/queries";
import RecurringTransactionsTile from "./RecurringTransactionsTile";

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
  const recurringTransactions = await getRecurringTransactionsTile(
    userId,
    startDate,
  );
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
      <RecurringTransactionsTile
        total="$182"
        meta="Closest expected repeat charges"
        transactions={[
          {
            dateLabel: "Jul 29",
            merchantName: "Netflix",
            amount: "$22.99",
          },
          {
            dateLabel: "Aug 1",
            merchantName: "iCloud",
            amount: "$9.99",
          },
          {
            dateLabel: "Aug 3",
            merchantName: "Spotify",
            amount: "$11.99",
          },
          {
            dateLabel: "Aug 8",
            merchantName: "Figma",
            amount: "$15.00",
          },
        ]}
      />
    </div>
  );
}
