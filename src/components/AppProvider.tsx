"use client";

import { createContext, useContext, ReactNode } from "react";
import { useExpenses } from "@/hooks/useExpenses";
import { Expense, ExpenseFormData } from "@/types/expense";

interface AppContextType {
  expenses: Expense[];
  isLoaded: boolean;
  addExpense: (data: ExpenseFormData) => Expense;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export default function AppProvider({ children }: { children: ReactNode }) {
  const value = useExpenses();
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
