"use client";

import { useState } from "react";
import ClientShell from "@/components/ClientShell";
import { useApp } from "@/components/AppProvider";
import SummaryCards from "@/components/SummaryCards";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import ExportHub from "@/components/ExportHub";

function DashboardContent() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } =
    useApp();
  const [showForm, setShowForm] = useState(false);
  const [showExportHub, setShowExportHub] = useState(false);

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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Track and manage your expenses
          </p>
        </div>
        <div className="flex gap-3">
          {expenses.length > 0 && (
            <button
              onClick={() => setShowExportHub(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 shadow-sm transition-all"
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
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              Export Hub
            </button>
          )}
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Expense
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            New Expense
          </h2>
          <ExpenseForm
            onSubmit={(data) => {
              addExpense(data);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <SummaryCards expenses={expenses} />

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Expenses
        </h2>
        <ExpenseList
          expenses={expenses}
          onUpdate={updateExpense}
          onDelete={deleteExpense}
        />
      </div>

      <ExportHub
        expenses={expenses}
        isOpen={showExportHub}
        onClose={() => setShowExportHub(false)}
      />
    </div>
  );
}

export default function Home() {
  return (
    <ClientShell>
      <DashboardContent />
    </ClientShell>
  );
}
