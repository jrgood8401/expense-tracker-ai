import { Expense, Category, ExpenseFilters, Budget, BudgetAlertLevel, BudgetStatus, BudgetOverview } from "@/types/expense";
import {
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  parseISO,
  startOfWeek,
  endOfWeek,
} from "date-fns";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function filterExpenses(
  expenses: Expense[],
  filters: ExpenseFilters
): Expense[] {
  return expenses.filter((expense) => {
    if (filters.category !== "All" && expense.category !== filters.category) {
      return false;
    }

    if (filters.dateRange) {
      const expenseDate = parseISO(expense.date);
      const start = parseISO(filters.dateRange.start);
      const end = parseISO(filters.dateRange.end);
      if (!isWithinInterval(expenseDate, { start, end })) {
        return false;
      }
    }

    if (filters.search) {
      const query = filters.search.toLowerCase();
      return (
        expense.description.toLowerCase().includes(query) ||
        expense.category.toLowerCase().includes(query)
      );
    }

    return true;
  });
}

export function getTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlySpending(expenses: Expense[]): number {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  return expenses
    .filter((e) => {
      const d = parseISO(e.date);
      return isWithinInterval(d, { start: monthStart, end: monthEnd });
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getWeeklySpending(expenses: Expense[]): number {
  const now = new Date();
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);
  return expenses
    .filter((e) => {
      const d = parseISO(e.date);
      return isWithinInterval(d, { start: weekStart, end: weekEnd });
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getSpendingByCategory(
  expenses: Expense[]
): { category: Category; amount: number; count: number }[] {
  const map = new Map<Category, { amount: number; count: number }>();
  for (const e of expenses) {
    const existing = map.get(e.category) || { amount: 0, count: 0 };
    map.set(e.category, {
      amount: existing.amount + e.amount,
      count: existing.count + 1,
    });
  }
  return Array.from(map.entries())
    .map(([category, data]) => ({ category, ...data }))
    .sort((a, b) => b.amount - a.amount);
}

export function getDailySpending(
  expenses: Expense[],
  days: number = 30
): { date: string; amount: number }[] {
  const now = new Date();
  const map = new Map<string, number>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    map.set(key, 0);
  }

  for (const e of expenses) {
    if (map.has(e.date)) {
      map.set(e.date, (map.get(e.date) || 0) + e.amount);
    }
  }

  return Array.from(map.entries()).map(([date, amount]) => ({ date, amount }));
}

export function getMonthlyTrend(
  expenses: Expense[]
): { month: string; amount: number }[] {
  const map = new Map<string, number>();
  for (const e of expenses) {
    const month = e.date.substring(0, 7); // YYYY-MM
    map.set(month, (map.get(month) || 0) + e.amount);
  }
  return Array.from(map.entries())
    .map(([month, amount]) => ({ month, amount }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12);
}

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#f97316",
  Transportation: "#3b82f6",
  Entertainment: "#a855f7",
  Shopping: "#ec4899",
  Bills: "#14b8a6",
  Other: "#6b7280",
};

export function getBudgetAlertLevel(percentage: number): BudgetAlertLevel {
  if (percentage >= 100) return "exceeded";
  if (percentage >= 80) return "warning";
  return "safe";
}

export function getBudgetOverview(expenses: Expense[], budget: Budget): BudgetOverview {
  const monthlyExpenses = expenses.filter((e) => {
    const d = parseISO(e.date);
    const now = new Date();
    return isWithinInterval(d, { start: startOfMonth(now), end: endOfMonth(now) });
  });

  const monthlySpent = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

  let overall: BudgetStatus | null = null;
  if (budget.monthlyLimit > 0) {
    const percentage = (monthlySpent / budget.monthlyLimit) * 100;
    overall = {
      spent: monthlySpent,
      limit: budget.monthlyLimit,
      percentage,
      alertLevel: getBudgetAlertLevel(percentage),
    };
  }

  const byCategory: Partial<Record<Category, BudgetStatus>> = {};
  for (const [cat, limit] of Object.entries(budget.categoryLimits)) {
    if (limit && limit > 0) {
      const catSpent = monthlyExpenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      const percentage = (catSpent / limit) * 100;
      byCategory[cat as Category] = {
        spent: catSpent,
        limit,
        percentage,
        alertLevel: getBudgetAlertLevel(percentage),
      };
    }
  }

  return { overall, byCategory };
}
