"use client";

import { Expense } from "@/types/expense";
import {
  formatCurrency,
  getTotalSpending,
  getMonthlySpending,
  getWeeklySpending,
  getSpendingByCategory,
} from "@/lib/utils";

interface Props {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: Props) {
  const total = getTotalSpending(expenses);
  const monthly = getMonthlySpending(expenses);
  const weekly = getWeeklySpending(expenses);
  const topCategory = getSpendingByCategory(expenses)[0];
  const avgExpense = expenses.length > 0 ? total / expenses.length : 0;

  const cards = [
    {
      label: "Total Spending",
      value: formatCurrency(total),
      sub: `${expenses.length} expenses`,
      color: "bg-indigo-50 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: "This Month",
      value: formatCurrency(monthly),
      sub: "Current month",
      color: "bg-emerald-50 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      label: "This Week",
      value: formatCurrency(weekly),
      sub: "Current week",
      color: "bg-amber-50 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
    {
      label: "Avg. Expense",
      value: formatCurrency(avgExpense),
      sub: topCategory ? `Top: ${topCategory.category}` : "No data",
      color: "bg-purple-50 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300",
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {card.label}
            </span>
            <span className={`p-2 rounded-lg ${card.color}`}>{card.icon}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{card.value}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
