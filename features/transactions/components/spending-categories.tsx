"use client";

import {
  Carousel,
  CarouselNext,
  CarouselPrevious,
  CarouselItem,
  CarouselContent,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";

type SpendingCategoryTransaction = {
  amount: number;
  category: string;
};

type SpendingCategoriesProps = {
  transactions: SpendingCategoryTransaction[];
};

export default function SpendingCategories({
  transactions,
}: SpendingCategoriesProps) {
  const totalSpending = transactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );

  const categoryTotals = new Map<
    string,
    { amount: number; transactionCount: number }
  >();

  for (const transaction of transactions) {
    const currentTotal = categoryTotals.get(transaction.category) ?? {
      amount: 0,
      transactionCount: 0,
    };

    categoryTotals.set(transaction.category, {
      amount: currentTotal.amount + transaction.amount,
      transactionCount: currentTotal.transactionCount + 1,
    });
  }

  const categories = Array.from(categoryTotals, ([category, totals]) => ({
    category: category.split("_").join(" "),
    ...totals,
    percentage: totalSpending === 0 ? 0 : (totals.amount / totalSpending) * 100,
  }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return (
    <div className="flex flex-1 w-full min-w-0">
      <Carousel className="w-full min-w-0">
        <CarouselContent>
          {categories.map((category, index: number) => (
            <CarouselItem
              className="sm:basis-1/2 md:basis-1/3 lg:basis-1/5"
              key={index}
            >
              <div className="p-1">
                <Card>
                  <CardContent className="flex flex-col min-h-45">
                    <div className="flex flex-1">
                      <div className="flex">
                        <div className="flex flex-col mb-auto">
                          <span className="text-base flex flex-1 font-semibold">
                            {category.category}
                          </span>
                          <p className="text-black/70">
                            {category.transactionCount}{" "}
                            {category.transactionCount === 1
                              ? "transaction"
                              : "transactions"}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="ml-auto size-10">
                        0{index + 1}
                      </Badge>
                    </div>
                    <div className="flex flex-col gap-y-3 w-full">
                      <span className="text-4xl font-semibold">
                        ${category.amount.toFixed(2)}
                      </span>
                      <Bubble
                        variant="secondary"
                        className="flex w-full max-w-full"
                      >
                        <BubbleContent className="w-full">
                          <div className="flex">
                            <p className="text-black/70 text-md">
                              Share of spending
                            </p>
                            <p className="ml-auto font-semibold text-md">
                              {Math.round(category.percentage)}%
                            </p>
                          </div>
                        </BubbleContent>
                      </Bubble>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-3 flex justify-center gap-2 lg:hidden">
          <CarouselPrevious className="static m-0" />
          <CarouselNext className="static m-0" />
        </div>
      </Carousel>
    </div>
  );
}
