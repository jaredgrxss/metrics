import {
  Car,
  Clapperboard,
  Hammer,
  HandHeart,
  HeartPulse,
  House,
  Landmark,
  Plane,
  Shapes,
  ShoppingBag,
  Sparkles,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { BudgetCategory } from "@/features/budgets/categories";

export const categoryIcons: Record<BudgetCategory, LucideIcon> = {
  food: Utensils,
  shopping: ShoppingBag,
  entertainment: Clapperboard,
  housing: House,
  transportation: Car,
  travel: Plane,
  health: HeartPulse,
  "personal-care": Sparkles,
  home: Hammer,
  services: Wrench,
  "government-and-giving": HandHeart,
  "bank-fees": Landmark,
  other: Shapes,
};
