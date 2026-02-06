"use client";

import { createContext, useContext, ReactNode } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import { useBudget } from "@/hooks/useBudget";
import { Expense, ExpenseFormData, Budget, Category } from "@/types/expense";

interface AppContextType {
  expenses: Expense[];
  isLoaded: boolean;
  addExpense: (data: ExpenseFormData) => Expense;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  budget: Budget;
  updateMonthlyLimit: (limit: number) => void;
  updateCategoryLimit: (category: Category, limit: number) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export default function AppProvider({ children }: { children: ReactNode }) {
  const expenseData = useExpenses();
  const budgetData = useBudget();

  const value: AppContextType = {
    ...expenseData,
    isLoaded: expenseData.isLoaded && budgetData.isLoaded,
    budget: budgetData.budget,
    updateMonthlyLimit: budgetData.updateMonthlyLimit,
    updateCategoryLimit: budgetData.updateCategoryLimit,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
