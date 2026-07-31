"use client";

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
  return <div></div>;
}
