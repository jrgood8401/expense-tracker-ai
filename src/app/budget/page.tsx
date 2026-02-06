"use client";

import ClientShell from "@/components/ClientShell";
import { useApp } from "@/components/AppProvider";
import BudgetSettings from "@/components/BudgetSettings";
import BudgetProgress from "@/components/BudgetProgress";

function BudgetContent() {
  const {
    expenses,
    isLoaded,
    budget,
    updateMonthlyLimit,
    updateCategoryLimit,
  } = useApp();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Budget</h1>
        <p className="text-gray-500 text-sm mt-1">
          Set spending limits and track your budget
        </p>
      </div>

      <BudgetProgress expenses={expenses} budget={budget} />
      <BudgetSettings
        budget={budget}
        onUpdateMonthly={updateMonthlyLimit}
        onUpdateCategory={updateCategoryLimit}
      />
    </div>
  );
}

export default function BudgetPage() {
  return (
    <ClientShell>
      <BudgetContent />
    </ClientShell>
  );
}
