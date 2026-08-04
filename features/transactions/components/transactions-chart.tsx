"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const chartConfig = {
  spending: {
    label: "Spending",
    color: "var(--chart-1)",
  },
  trend: {
    label: "Trend",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export type TransactionChartData = {
  date: string;
  amount: number;
};

type TransactionsChartProps = {
  transactions: TransactionChartData[];
};

const timeRangeLabels = {
  "180d": "Last 6 months",
  "90d": "Last 3 months",
  "30d": "Last 30 days",
} as const;

const rangeDays = {
  "30d": 30,
  "90d": 90,
  "180d": 180,
} as const;

type TimeRange = keyof typeof rangeDays;

export default function TransactionsChart({
  transactions,
}: TransactionsChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("180d");

  const chartData = useMemo(() => {
    const dailyBuckets = timeRange === "30d";
    const bucketDays = dailyBuckets ? 1 : 7;
    const rollingWindow = dailyBuckets ? 7 : 4;
    const today = new Date();

    today.setUTCHours(0, 0, 0, 0);

    const visibleStart = new Date(today);
    visibleStart.setUTCDate(
      visibleStart.getUTCDate() - rangeDays[timeRange] + 1,
    );

    if (!dailyBuckets) {
      visibleStart.setUTCDate(
        visibleStart.getUTCDate() - visibleStart.getUTCDay(),
      );
    }

    const calculationStart = new Date(visibleStart);
    calculationStart.setUTCDate(
      calculationStart.getUTCDate() - bucketDays * (rollingWindow - 1),
    );

    const spendingByBucket = new Map<string, number>();

    for (const transaction of transactions) {
      const transactionDate = new Date(transaction.date);
      transactionDate.setUTCHours(0, 0, 0, 0);

      if (transactionDate < calculationStart || transactionDate > today) {
        continue;
      }

      if (!dailyBuckets) {
        transactionDate.setUTCDate(
          transactionDate.getUTCDate() - transactionDate.getUTCDay(),
        );
      }

      const bucket = transactionDate.toISOString();
      spendingByBucket.set(
        bucket,
        (spendingByBucket.get(bucket) ?? 0) + transaction.amount,
      );
    }

    const buckets: Array<{ date: string; spending: number }> = [];

    for (
      const bucketDate = new Date(calculationStart);
      bucketDate <= today;
      bucketDate.setUTCDate(bucketDate.getUTCDate() + bucketDays)
    ) {
      const date = bucketDate.toISOString();
      buckets.push({
        date,
        spending: spendingByBucket.get(date) ?? 0,
      });
    }

    return buckets.slice(rollingWindow - 1).map((bucket, index) => {
      const bucketIndex = index + rollingWindow - 1;
      const window = buckets.slice(
        bucketIndex - rollingWindow + 1,
        bucketIndex + 1,
      );
      const trend =
        window.reduce((total, point) => total + point.spending, 0) /
        rollingWindow;

      return {
        ...bucket,
        trend,
      };
    });
  }, [timeRange, transactions]);

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>Your Spending</CardTitle>
          <CardDescription>
            See how your spending changes alongside its recent trend.
          </CardDescription>
        </div>
        <Select
          value={timeRange}
          onValueChange={(value) => {
            if (value && value in rangeDays) {
              setTimeRange(value as TimeRange);
            }
          }}
        >
          <SelectTrigger
            className="hidden w-[160px] cursor-pointer rounded-lg sm:ml-auto sm:flex"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Select range">
              {(value) =>
                value
                  ? timeRangeLabels[value as keyof typeof timeRangeLabels]
                  : "Select range"
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="180d" className="cursor-pointer rounded-lg">
              Last 6 months
            </SelectItem>
            <SelectItem value="90d" className="cursor-pointer rounded-lg">
              Last 3 months
            </SelectItem>
            <SelectItem value="30d" className="cursor-pointer rounded-lg">
              Last 30 days
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="fillSpending" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-spending)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-spending)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillTrend" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-trend)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-trend)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  className="min-w-40"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="trend"
              type="monotone"
              fill="url(#fillTrend)"
              stroke="var(--color-trend)"
            />
            <Area
              dataKey="spending"
              type="monotone"
              fill="url(#fillSpending)"
              stroke="var(--color-spending)"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
