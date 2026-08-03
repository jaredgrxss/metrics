import Tile from "@/components/Tile";
import {
  getDashboardTiles,
  getRecurringTransactionsTile,
} from "@/features/dashboard/queries";
import RecurringTransactionsTile from "./recurring-transactions-tile";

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
    <div className="mx-auto md:mx-0 mt-5 grid w-full max-w-md md:max-w-none grid-cols-2 md:grid-cols-3 gap-3 pb-6 md:pb-1">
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
        total={recurringTransactions.total}
        meta={recurringTransactions.meta}
        transactions={recurringTransactions.transactions}
      />
    </div>
  );
}
