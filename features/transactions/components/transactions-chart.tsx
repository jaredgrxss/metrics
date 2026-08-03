"use client";

import { useState } from "react";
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
  visitors: {
    label: "Visitors",
  },
  spending: {
    label: "Spending",
    color: "var(--chart-1)",
  },
  typical: {
    label: "Typical",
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

export default function TransactionsChart({
  transactions,
}: TransactionsChartProps) {
  const [range, setRange] = useState("90");

  const filteredTransactions = transactions.filter((transaction) => {});

  return <div></div>;
}
