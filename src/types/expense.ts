export const CATEGORIES = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Expense {
  id: string;
  date: string; // ISO date string
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface ExpenseFilters {
  category: Category | "All";
  dateRange: DateRange | null;
  search: string;
}

export interface Budget {
  monthlyLimit: number;
  categoryLimits: Partial<Record<Category, number>>;
}

export type BudgetAlertLevel = "safe" | "warning" | "exceeded";

export interface BudgetStatus {
  spent: number;
  limit: number;
  percentage: number;
  alertLevel: BudgetAlertLevel;
}

export interface BudgetOverview {
  overall: BudgetStatus | null;
  byCategory: Partial<Record<Category, BudgetStatus>>;
}
