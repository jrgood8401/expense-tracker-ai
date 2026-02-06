"use client";

import ClientShell from "@/components/ClientShell";
import { useApp } from "@/components/AppProvider";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import { exportToCSV } from "@/lib/storage";

function ExpensesContent() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } =
    useApp();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Expenses</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Add, edit, and manage all your expenses
          </p>
        </div>
        {expenses.length > 0 && (
          <button
            onClick={() => exportToCSV(expenses)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Export CSV
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Add New Expense
        </h2>
        <ExpenseForm onSubmit={addExpense} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          All Expenses
        </h2>
        <ExpenseList
          expenses={expenses}
          onUpdate={updateExpense}
          onDelete={deleteExpense}
        />
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <ClientShell>
      <ExpensesContent />
    </ClientShell>
  );
}
