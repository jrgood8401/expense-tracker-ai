"use client";

import { useState, useEffect, useCallback } from "react";
import { Budget, Category } from "@/types/expense";
import { loadBudget, saveBudget } from "@/lib/storage";

const DEFAULT_BUDGET: Budget = {
  monthlyLimit: 0,
  categoryLimits: {},
};

export function useBudget() {
  const [budget, setBudgetState] = useState<Budget>(DEFAULT_BUDGET);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = loadBudget();
    if (saved) setBudgetState(saved);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveBudget(budget);
    }
  }, [budget, isLoaded]);

  const updateMonthlyLimit = useCallback((limit: number) => {
    setBudgetState((prev) => ({ ...prev, monthlyLimit: limit }));
  }, []);

  const updateCategoryLimit = useCallback((category: Category, limit: number) => {
    setBudgetState((prev) => ({
      ...prev,
      categoryLimits: { ...prev.categoryLimits, [category]: limit },
    }));
  }, []);

  return { budget, isLoaded, updateMonthlyLimit, updateCategoryLimit };
}
