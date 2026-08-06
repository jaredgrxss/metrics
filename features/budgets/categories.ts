export const budgetCategories = [
  { key: "food", label: "Food & Dining" },
  { key: "shopping", label: "Shopping" },
  { key: "entertainment", label: "Entertainment" },
  { key: "housing", label: "Housing & Utilities" },
  { key: "transportation", label: "Transportation" },
  { key: "travel", label: "Travel" },
  { key: "health", label: "Health & Medical" },
  { key: "personal-care", label: "Personal Care" },
  { key: "home", label: "Home Improvement" },
  { key: "services", label: "Services" },
  { key: "government-and-giving", label: "Government & Giving" },
  { key: "bank-fees", label: "Bank Fees" },
  { key: "other", label: "Other" },
] as const;

export type BudgetCategory = (typeof budgetCategories)[number]["key"];

const plaidCategoryMap: Record<string, BudgetCategory | null> = {
  BANK_FEES: "bank-fees",
  ENTERTAINMENT: "entertainment",
  FOOD_AND_DRINK: "food",
  GENERAL_MERCHANDISE: "shopping",
  GENERAL_SERVICES: "services",
  GOVERNMENT_AND_NON_PROFIT: "government-and-giving",
  HOME_IMPROVEMENT: "home",
  INCOME: null,
  LOAN_DISBURSEMENTS: null,
  LOAN_PAYMENTS: null,
  MEDICAL: "health",
  OTHER: "other",
  PERSONAL_CARE: "personal-care",
  RENT_AND_UTILITIES: "housing",
  TRANSFER_IN: null,
  TRANSFER_OUT: null,
  TRANSPORTATION: "transportation",
  TRAVEL: "travel",
};

export function mapPlaidCategory(category?: string): BudgetCategory | null {
  if (!category) {
    return "other";
  }

  return plaidCategoryMap[category] === undefined
    ? "other"
    : plaidCategoryMap[category];
}
